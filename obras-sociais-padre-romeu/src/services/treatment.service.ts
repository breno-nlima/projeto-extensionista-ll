import type {
    IServiceRepository,
    CreateServiceInput,
    Service,
} from "@/repositories/interfaces/service.repository.interface";
import type { IActivityRepository } from "@/repositories/interfaces/activity.repository.interface";
import type { IPastoralRepository } from "@/repositories/interfaces/pastoral.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { IReferralRepository } from "@/repositories/interfaces/referral.repository.interface";
import type { CrossPastoralAlert } from "@/business-rules/services.rules";
import {
    decideServiceStatus,
    checkCanRegularize,
    checkCanConfirmDelivery,
    isActivityLimitReached,
} from "@/business-rules/services-status.rules";
import type { RecipientService } from "@/services/recipient.service";
import { ok, fail, type Result, type Actor } from "@/services/result";

export type RegisterServiceInput = Omit<CreateServiceInput, "status">;

export type RegisterServiceResult = {
    service: Service;
    crossPastoralAlert: CrossPastoralAlert;
};

export class TreatmentService {
    constructor(
        private readonly serviceRepo: IServiceRepository,
        private readonly activityRepo: IActivityRepository,
        private readonly pastoralRepo: IPastoralRepository,
        private readonly recipientRepo: IRecipientRepository,
        private readonly recipientService: RecipientService,
        private readonly referralRepo: IReferralRepository,
        private readonly auditRepo: IAuditLogRepository // Mongo, fora de transação
    ) {}

    private async audit(actor: Actor, acao: string, entidadeIdAfetado: number): Promise<void> {
        try {
            await this.auditRepo.register({
                usuarioId: actor.userId,
                acao,
                entidadeAfetada: "service",
                entidadeIdAfetado,
            });
        } catch (error) {
            console.error(`Falha ao registrar auditoria (${acao}, service ${entidadeIdAfetado})`, error);
        }
    }

    private async fulfillReferrals(
        recipientId: number,
        pastoralId: number,
        serviceId: number
    ): Promise<void> {
        try {
            await this.referralRepo.fulfillPending(recipientId, pastoralId, serviceId, new Date());
        } catch (error) {
            console.error(`Falha ao dar baixa em encaminhamentos (service ${serviceId})`, error);
        }
    }

    // RN06 + RN16 — registra o atendimento, define o estado e devolve o alerta de cruzamento.
    // recipientId opcional: sem ele, vira ANONIMO (demanda livre) ou PENDENTE (exige cadastro).
    async register(actor: Actor, data: RegisterServiceInput): Promise<Result<RegisterServiceResult>> {
        const activity = await this.activityRepo.findById(data.activityId);
        if (!activity) return fail("NOT_FOUND", "Atividade não encontrada.");

        const pastoral = await this.pastoralRepo.findById(activity.pastoralId);
        if (!pastoral) return fail("NOT_FOUND", "Pastoral não encontrada.");

        // Pastoral com limite por atividade (ex.: Pão e Sopa): recusa ao atingir.
        if (pastoral.serviceLimitPerActivity !== null) {
            const already = (await this.serviceRepo.findByActivity(activity.id)).length;
            if (isActivityLimitReached(pastoral.serviceLimitPerActivity, already)) {
                return fail("CONFLICT", "O limite de atendimentos desta atividade já foi atingido.");
            }
        }

        let crossPastoralAlert: CrossPastoralAlert = { hasAlert: false };

        if (data.recipientId !== undefined) {
            const recipient = await this.recipientRepo.findSummaryById(data.recipientId);
            if (!recipient) return fail("NOT_FOUND", "Beneficiário não encontrado.");

            // Calculado ANTES de gravar: se a consulta falhar, nada foi registrado.
            const alert = await this.recipientService.checkCrossPastoralAttendance(
                data.recipientId,
                activity.pastoralId
            );
            if (!alert.ok) return fail(alert.code, alert.reason);
            crossPastoralAlert = alert.data;
        }

        const status = decideServiceStatus(pastoral.enrollmentMode, data.recipientId !== undefined);
        const service = await this.serviceRepo.create({ ...data, status });
        await this.audit(actor, "REGISTRAR_ATENDIMENTO", service.id);

        if (data.recipientId !== undefined) {
            await this.fulfillReferrals(data.recipientId, activity.pastoralId, service.id);
        }

        return ok({ service, crossPastoralAlert });
    }

    // RN16 — vincula um beneficiário a um atendimento PENDENTE.
    async regularize(
        actor: Actor,
        serviceId: number,
        recipientId: number
    ): Promise<Result<RegisterServiceResult>> {
        const service = await this.serviceRepo.findById(serviceId);
        if (!service) return fail("NOT_FOUND", "Atendimento não encontrado.");

        const blocked = checkCanRegularize(service.status);
        if (blocked) return fail("CONFLICT", blocked);

        const recipient = await this.recipientRepo.findSummaryById(recipientId);
        if (!recipient) return fail("NOT_FOUND", "Beneficiário não encontrado.");

        const activity = await this.activityRepo.findById(service.activityId);
        if (!activity) return fail("NOT_FOUND", "Atividade não encontrada.");

        const alert = await this.recipientService.checkCrossPastoralAttendance(
            recipientId,
            activity.pastoralId
        );
        if (!alert.ok) return fail(alert.code, alert.reason);

        const done = await this.serviceRepo.regularize(serviceId, recipientId);
        if (!done) return fail("CONFLICT", "O atendimento foi alterado por outra pessoa. Atualize e tente de novo.");

        const updated = await this.serviceRepo.findById(serviceId);
        if (!updated) return fail("NOT_FOUND", "Atendimento não encontrado.");

        await this.audit(actor, "REGULARIZAR_ATENDIMENTO", serviceId);
        await this.fulfillReferrals(recipientId, activity.pastoralId, serviceId);
        return ok({ service: updated, crossPastoralAlert: alert.data });
    }

    // RN17 — confirmação digital da entrega, uma única vez, registrando quem confirmou.
    async confirmDelivery(actor: Actor, serviceId: number): Promise<Result<Service>> {
        const service = await this.serviceRepo.findById(serviceId);
        if (!service) return fail("NOT_FOUND", "Atendimento não encontrado.");

        const blocked = checkCanConfirmDelivery(service);
        if (blocked) return fail("CONFLICT", blocked);

        const done = await this.serviceRepo.confirmDelivery(serviceId, actor.userId, new Date());
        if (!done) return fail("CONFLICT", "A entrega já foi confirmada ou o atendimento mudou.");

        const updated = await this.serviceRepo.findById(serviceId);
        if (!updated) return fail("NOT_FOUND", "Atendimento não encontrado.");

        await this.audit(actor, "CONFIRMAR_ENTREGA", serviceId);
        return ok(updated);
    }

    async listByActivity(activityId: number): Promise<Result<Service[]>> {
        return ok(await this.serviceRepo.findByActivity(activityId));
    }

    async listByRecipient(recipientId: number): Promise<Result<Service[]>> {
        return ok(await this.serviceRepo.findByRecipient(recipientId));
    }
}