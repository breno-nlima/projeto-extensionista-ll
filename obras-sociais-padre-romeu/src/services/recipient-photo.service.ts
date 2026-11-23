import type { ImageAuthorization } from "@/business-rules/photo.rules";
import type { IRecipientPhotoRepository } from "@/repositories/interfaces/recipient-photo.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { IFileStorage } from "@/services/interfaces/file-storage";
import type { IImageProcessor } from "@/services/interfaces/image-processor";
import { canDeleteRecipient } from "@/business-rules/acess-control.rules";
import {
    validatePhoto,
    buildPhotoKey,
    checkPhotoAllowed,
    validateImageAuthorizationInput,
    imageAuthorizationExpiry,
    IMAGE_AUTHORIZATION_DEFAULT_MONTHS,
    PHOTO_URL_TTL_SECONDS,
} from "@/business-rules/photo.rules";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Result, type Actor } from "@/services/result";

export class RecipientPhotoService {
    constructor(
        private readonly photoRepo: IRecipientPhotoRepository,
        private readonly storage: IFileStorage,
        private readonly processor: IImageProcessor,
        private readonly auditRepo: IAuditLogRepository, // Mongo, fora de transação
        private readonly newId: () => string = () => crypto.randomUUID(),
        private readonly now: () => Date = () => new Date()
    ) {}

    // RN13 — envia ou troca a foto. Menores só com autorização de imagem válida.
    async upload(actor: Actor, recipientId: number, bytes: Uint8Array): Promise<Result<{ recipientId: number }>> {
        const invalid = validatePhoto(bytes);
        if (invalid) return fail("VALIDATION", invalid);

        const subject = await this.photoRepo.getSubject(recipientId);
        if (!subject) return fail("NOT_FOUND", "Beneficiário não encontrado.");

        const blocked = checkPhotoAllowed(subject.birthDate, subject.authorization, this.now());
        if (blocked) return fail("CONFLICT", blocked);

        let processed: { bytes: Uint8Array; contentType: string };
        try {
            processed = await this.processor.processPhoto(bytes);
        } catch {
            return fail("VALIDATION", "Imagem inválida ou corrompida.");
        }

        const previousKey = subject.photoKey;
        const newKey = buildPhotoKey(recipientId, this.newId());

        try {
            await this.storage.put(newKey, processed.bytes, processed.contentType);
        } catch (error) {
            console.error(`Falha ao gravar a foto no armazenamento (beneficiário ${recipientId})`, error);
            return fail("EXTERNAL_FAILURE", "Não foi possível salvar a foto. Tente novamente.");
        }

        try {
            await this.photoRepo.setPhotoKey(recipientId, newKey);
        } catch (error) {
            // Não deixa um arquivo sem dono no armazenamento.
            await this.storage.delete(newKey).catch(() => undefined);
            throw error;
        }

        // A foto antiga já não é referenciada: se apagar falhar, só fica um arquivo órfão.
        if (previousKey) {
            await this.storage.delete(previousKey).catch((error) => {
                console.error(`Falha ao apagar a foto antiga (${previousKey})`, error);
            });
        }

        await auditSafely(this.auditRepo, actor, "ENVIAR_FOTO", "recipient", recipientId);
        return ok({ recipientId });
    }

    // Link temporário para exibir a foto. Com a autorização vencida, a foto não é exibida.
    async getUrl(
        _actor: Actor,
        recipientId: number
    ): Promise<Result<{ url: string; expiresInSeconds: number }>> {
        const subject = await this.photoRepo.getSubject(recipientId);
        if (!subject) return fail("NOT_FOUND", "Beneficiário não encontrado.");
        if (!subject.photoKey) return fail("NOT_FOUND", "Este beneficiário não tem foto.");

        const blocked = checkPhotoAllowed(subject.birthDate, subject.authorization, this.now());
        if (blocked) return fail("CONFLICT", blocked);

        try {
            const url = await this.storage.getSignedUrl(subject.photoKey, PHOTO_URL_TTL_SECONDS);
            return ok({ url, expiresInSeconds: PHOTO_URL_TTL_SECONDS });
        } catch (error) {
            console.error(`Falha ao gerar o link da foto (beneficiário ${recipientId})`, error);
            return fail("EXTERNAL_FAILURE", "Não foi possível carregar a foto. Tente novamente.");
        }
    }

    async getImageStatus(
        _actor: Actor,
        recipientId: number
    ): Promise<
        Result<{
            recipientId: number;
            hasPhoto: boolean;
            photoAllowed: boolean;
            blockedReason: string | null;
            authorization: ImageAuthorization;
        }>
    > {
        const subject = await this.photoRepo.getSubject(recipientId);
        if (!subject) return fail("NOT_FOUND", "Beneficiário não encontrado.");

        const blockedReason = checkPhotoAllowed(subject.birthDate, subject.authorization, this.now());
        return ok({
            recipientId,
            hasPhoto: subject.photoKey !== null,
            photoAllowed: blockedReason === null,
            blockedReason,
            authorization: subject.authorization,
        });
    }

    // Só o coordenador remove a foto (sem mexer na autorização).
    async remove(actor: Actor, recipientId: number): Promise<Result<{ recipientId: number }>> {
        if (!canDeleteRecipient(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem remover fotos.");
        }

        const subject = await this.photoRepo.getSubject(recipientId);
        if (!subject) return fail("NOT_FOUND", "Beneficiário não encontrado.");
        if (!subject.photoKey) return fail("NOT_FOUND", "Este beneficiário não tem foto.");

        // Primeiro o banco: se apagar o arquivo falhar, a foto já não aparece para ninguém.
        await this.photoRepo.setPhotoKey(recipientId, null);
        await this.storage.delete(subject.photoKey).catch((error) => {
            console.error(`Falha ao apagar a foto (${subject.photoKey})`, error);
        });

        await auditSafely(this.auditRepo, actor, "REMOVER_FOTO", "recipient", recipientId);
        return ok({ recipientId });
    }

    // Registra (ou renova) a autorização de uso de imagem, dada pelo responsável legal.
    async registerImageAuthorization(
        actor: Actor,
        recipientId: number,
        input: { authorizedBy: string; months?: number }
    ): Promise<Result<{ recipientId: number; expiresAt: Date }>> {
        const months = input.months ?? IMAGE_AUTHORIZATION_DEFAULT_MONTHS;
        const invalid = validateImageAuthorizationInput({ authorizedBy: input.authorizedBy, months });
        if (invalid) return fail("VALIDATION", invalid);

        if (!(await this.photoRepo.getSubject(recipientId))) {
            return fail("NOT_FOUND", "Beneficiário não encontrado.");
        }

        const authorizedAt = this.now();
        const expiresAt = imageAuthorizationExpiry(authorizedAt, months);
        await this.photoRepo.setImageAuthorization(recipientId, {
            authorizedAt,
            expiresAt,
            authorizedBy: input.authorizedBy.trim(),
        });

        await auditSafely(this.auditRepo, actor, "REGISTRAR_AUTORIZACAO_IMAGEM", "recipient", recipientId);
        return ok({ recipientId, expiresAt });
    }

    // Revoga a autorização e apaga a foto (o responsável pediu para deixar de usar a imagem).
    // Qualquer agente pode registrar a revogação: é um direito, não uma permissão.
    async revokeImageAuthorization(actor: Actor, recipientId: number): Promise<Result<{ recipientId: number }>> {
        const subject = await this.photoRepo.getSubject(recipientId);
        if (!subject) return fail("NOT_FOUND", "Beneficiário não encontrado.");

        await this.photoRepo.setImageAuthorization(recipientId, null);

        if (subject.photoKey) {
            await this.photoRepo.setPhotoKey(recipientId, null);
            await this.storage.delete(subject.photoKey).catch((error) => {
                console.error(`Falha ao apagar a foto (${subject.photoKey})`, error);
            });
        }

        await auditSafely(this.auditRepo, actor, "REVOGAR_AUTORIZACAO_IMAGEM", "recipient", recipientId);
        return ok({ recipientId });
    }
}