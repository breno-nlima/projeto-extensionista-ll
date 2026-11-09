import type {
    IRecipientRepository,
    CreateRecipientInput,
    UpdateRecipientInput,
    Recipient,
    RecipientSummary,
} from "@/repositories/interfaces/recipient.repository.interface";
import type { IServiceRepository } from "@/repositories/interfaces/service.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { IUnitOfWork } from "@/services/interfaces/unit-of-work";
import { resolveRecipientVisibility, canDeleteRecipient } from "@/business-rules/acess-control.rules";
import {
    decideRecipientRegistration,
    validateCpfFormat,
    validateIndividualIncome,
} from "@/business-rules/recipient.rules";
import {
    findPossibleDuplicates,
    validateIdentification,
    type PersonIdentity,
} from "@/business-rules/duplicate.rules";
import {
    detectCrossPastoralAttendance,
    type CrossPastoralAlert,
    type OtherPastoralAttendance,
} from "@/business-rules/services.rules";
import { normalizeBrazilianPhone } from "@/business-rules/notification.rules";
import { ok, fail, type Result, type Actor } from "@/services/result";
import type { IRecipientPhotoRepository } from "@/repositories/interfaces/recipient-photo.repository.interface";
import type { IFileStorage } from "@/services/interfaces/file-storage";

export type RecipientView =
    | { visibility: "FULL"; data: Recipient }
    | { visibility: "SUMMARY"; data: RecipientSummary };

export type CreateRecipientOutcome =
    | { status: "CREATED"; userId: number }
    | { status: "EXISTING"; userId: number } // reaproveitado pelo CPF (RN01)
    | { status: "POSSIBLE_DUPLICATE"; candidates: PersonIdentity[] }; // RN12: nada foi criado

export class RecipientService {
    constructor(
        private readonly recipientRepo: IRecipientRepository,
        private readonly serviceRepo: IServiceRepository,
        private readonly uow: IUnitOfWork,
        private readonly photoRepo: IRecipientPhotoRepository,
        private readonly storage: IFileStorage,
        private readonly auditRepo: IAuditLogRepository // vem do Mongo, fora da transação
    ) {}

    // A operação já foi confirmada no Postgres: se o log falhar, não desfazemos
    // nem devolvemos erro (a operação aconteceu). Só registramos a falha.
    private async audit(actor: Actor, acao: string, entidadeIdAfetado: number): Promise<void> {
        try {
            await this.auditRepo.register({
                usuarioId: actor.userId,
                acao,
                entidadeAfetada: "recipient",
                entidadeIdAfetado,
            });
        } catch (error) {
            console.error(`Falha ao registrar auditoria (${acao}, recipient ${entidadeIdAfetado})`, error);
        }
    }

    // RN01 + RN12 — CPF opcional; reaproveita pelo CPF; avisa duplicidade por nome + nascimento.
    // O número de cadastro é o próprio userId devolvido.
    async create(
        actor: Actor,
        data: CreateRecipientInput,
        options: { confirmDuplicate?: boolean } = {}
    ): Promise<Result<CreateRecipientOutcome>> {
        const cpf = data.cpf?.trim() || undefined;

        // Sem CPF, a data de nascimento é obrigatória (é ela que permite detectar duplicidade).
        const identification = validateIdentification(cpf, data.birthDate);
        if (identification) return fail("VALIDATION", identification);

        if (cpf !== undefined) {
            const cpfCheck = validateCpfFormat(cpf);
            if (!cpfCheck.valid) return fail("VALIDATION", cpfCheck.reason);
        }

        const incomeCheck = validateIndividualIncome(data.individualIncome);
        if (!incomeCheck.valid) return fail("VALIDATION", incomeCheck.reason);

        const result = await this.uow.run<Result<CreateRecipientOutcome>>(
            async ({ userRepo, recipientRepo }) => {
                if (cpf !== undefined) {
                    const decision = decideRecipientRegistration(await userRepo.findByCpf(cpf));

                    if (decision.action === "USE_EXISTING") {
                        const existing = await recipientRepo.findSummaryById(decision.existingUserId);
                        if (!existing) {
                            return fail("CONFLICT", "Este CPF já está cadastrado, mas não como beneficiário.");
                        }
                        return ok({ status: "EXISTING", userId: existing.userId });
                    }
                }

                // RN12: só avisa se for criar um cadastro novo e o agente ainda não confirmou.
                if (!options.confirmDuplicate && data.birthDate) {
                    const day = new Date(data.birthDate.toISOString().slice(0, 10)); // só a data, em UTC
                    const candidates = findPossibleDuplicates(
                        { name: data.name, birthDate: day },
                        await recipientRepo.findIdentitiesByBirthDate(day)
                    );
                    if (candidates.length > 0) {
                        return ok({ status: "POSSIBLE_DUPLICATE", candidates });
                    }
                }

                const created = await recipientRepo.create({ ...data, cpf });
                return ok({ status: "CREATED", userId: created.userId });
            }
        );

        if (result.ok && result.data.status === "CREATED") {
            await this.audit(actor, "CRIAR_BENEFICIARIO", result.data.userId);
        }
        return result;
    }

    // RN02 — devolve resumo ou completo conforme o accessLevel de quem pede.
    async getById(actor: Actor, userId: number): Promise<Result<RecipientView>> {
        const visibility = resolveRecipientVisibility(actor.accessLevel);

        if (visibility === "FULL") {
            const recipient = await this.recipientRepo.findById(userId);
            if (!recipient) return fail("NOT_FOUND", "Beneficiário não encontrado.");
            return ok({ visibility: "FULL", data: recipient });
        }

        const summary = await this.recipientRepo.findSummaryById(userId);
        if (!summary) return fail("NOT_FOUND", "Beneficiário não encontrado.");
        return ok({ visibility: "SUMMARY", data: summary });
    }

    async list(actor: Actor): Promise<Result<RecipientView[]>> {
        const visibility = resolveRecipientVisibility(actor.accessLevel);

        if (visibility === "FULL") {
            const all = await this.recipientRepo.findAll();
            return ok(all.map((data) => ({ visibility: "FULL" as const, data })));
        }

        const all = await this.recipientRepo.findSummaryAll();
        return ok(all.map((data) => ({ visibility: "SUMMARY" as const, data })));
    }

    async update(
        actor: Actor,
        userId: number,
        data: UpdateRecipientInput
    ): Promise<Result<{ userId: number }>> {
        const incomeCheck = validateIndividualIncome(data.individualIncome);
        if (!incomeCheck.valid) return fail("VALIDATION", incomeCheck.reason);

        let consentRevoked = false;
        const result = await this.uow.run<Result<{ userId: number }>>(async ({ recipientRepo }) => {
            const existing = await recipientRepo.findById(userId);
            if (!existing) return fail("NOT_FOUND", "Beneficiário não encontrado.");

            await recipientRepo.update(userId, data);

            // RN18: o consentimento foi dado para aquele número. Trocou o telefone -> confirmar de novo.
            if (
                data.phone !== undefined &&
                data.phone !== existing.user.phone &&
                existing.whatsappConsentAt !== null
            ) {
                await recipientRepo.setWhatsappConsent(userId, null);
                consentRevoked = true;
            }
            return ok({ userId });
        });

        if (result.ok) {
            await this.audit(actor, "ATUALIZAR_BENEFICIARIO", userId);
            if (consentRevoked) await this.audit(actor, "REVOGAR_CONSENTIMENTO_WHATSAPP", userId);
        }
        return result;
    }

    // RN18 — registra ou revoga o consentimento para receber avisos por WhatsApp.
    // Para consentir, o beneficiário precisa ter um celular válido cadastrado.
    async setWhatsappConsent(
        actor: Actor,
        userId: number,
        consented: boolean
    ): Promise<Result<{ userId: number; whatsappConsentAt: Date | null }>> {
        const recipient = await this.recipientRepo.findById(userId);
        if (!recipient) return fail("NOT_FOUND", "Beneficiário não encontrado.");

        if (consented && !normalizeBrazilianPhone(recipient.user.phone)) {
            return fail("VALIDATION", "Cadastre um celular válido antes de registrar o consentimento.");
        }

        // Já está no estado pedido: nada a fazer.
        if (consented === (recipient.whatsappConsentAt !== null)) {
            return ok({ userId, whatsappConsentAt: recipient.whatsappConsentAt });
        }

        const at = consented ? new Date() : null;
        await this.recipientRepo.setWhatsappConsent(userId, at);
        await this.audit(
            actor,
            consented ? "REGISTRAR_CONSENTIMENTO_WHATSAPP" : "REVOGAR_CONSENTIMENTO_WHATSAPP",
            userId
        );
        return ok({ userId, whatsappConsentAt: at });
    }

    async delete(actor: Actor, userId: number): Promise<Result<{ userId: number }>> {
        if (!canDeleteRecipient(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem excluir beneficiários.");
        }

        // Sem esta trava o banco apagaria o beneficiário e deixaria os atendimentos dele
        // sem dono (recipientId nulo), o que muda os relatórios e some com o histórico.
        const attendances = await this.serviceRepo.findByRecipient(userId);
        if (attendances.length > 0) {
            return fail("CONFLICT", "Não é possível excluir um beneficiário com atendimentos registrados.");
        }

        // A chave precisa ser lida antes: depois de excluir a linha, ela não existe mais.
        const photoKey = (await this.photoRepo.getSubject(userId))?.photoKey ?? null;

        const result = await this.uow.run<Result<{ userId: number }>>(async ({ recipientRepo }) => {
            if (!(await recipientRepo.findSummaryById(userId))) {
                return fail("NOT_FOUND", "Beneficiário não encontrado.");
            }
            await recipientRepo.delete(userId);
            return ok({ userId });
        });

        if (result.ok) {
            // Já excluído no banco: se apagar o arquivo falhar, só registramos (fica um arquivo órfão).
            if (photoKey) {
                await this.storage.delete(photoKey).catch((error) => {
                    console.error(`Falha ao apagar a foto do beneficiário excluído (${photoKey})`, error);
                });
            }
            await this.audit(actor, "EXCLUIR_BENEFICIARIO", userId);
        }
        return result;
    }

    // RN06 — alerta de atendimento cruzado (atendimentos em OUTRAS pastorais).
    async checkCrossPastoralAttendance(
        recipientId: number,
        currentPastoralId: number
    ): Promise<Result<CrossPastoralAlert>> {
        const records = await this.serviceRepo.findByRecipientWithPastoral(recipientId);

        // Agrupa por pastoral guardando a data mais recente, ignorando a pastoral atual.
        const byPastoral = new Map<number, OtherPastoralAttendance>();
        for (const r of records) {
            if (r.pastoralId === currentPastoralId) continue;
            const current = byPastoral.get(r.pastoralId);
            if (!current || r.serviceDate > current.lastServiceDate) {
                byPastoral.set(r.pastoralId, {
                    pastoralId: r.pastoralId,
                    pastoralName: r.pastoralName,
                    lastServiceDate: r.serviceDate,
                });
            }
        }

        return ok(detectCrossPastoralAttendance([...byPastoral.values()]));
    }
}