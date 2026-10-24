import type {
    IServiceRepository,
    CreateServiceInput,
    Service,
} from "@/repositories/interfaces/service.repository.interface";
import type { IActivityRepository } from "@/repositories/interfaces/activity.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { CrossPastoralAlert } from "@/business-rules/services.rules";
import type { RecipientService } from "@/services/recipient.service";
import { ok, fail, type Result, type Actor } from "@/services/result";

export type RegisterServiceResult = {
    service: Service;
    crossPastoralAlert: CrossPastoralAlert;
};

export class TreatmentService {
    constructor(
        private readonly serviceRepo: IServiceRepository,
        private readonly activityRepo: IActivityRepository,
        private readonly recipientRepo: IRecipientRepository,
        private readonly recipientService: RecipientService,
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

    // RN06 — registra o atendimento e devolve o alerta de atendimento cruzado.
    // recipientId opcional: Pão e Sopa atendem sem cadastro (RN04).
    async register(actor: Actor, data: CreateServiceInput): Promise<Result<RegisterServiceResult>> {
        const activity = await this.activityRepo.findById(data.activityId);
        if (!activity) return fail("Atividade não encontrada.");

        let crossPastoralAlert: CrossPastoralAlert = { hasAlert: false };

        if (data.recipientId !== undefined) {
            const recipient = await this.recipientRepo.findSummaryById(data.recipientId);
            if (!recipient) return fail("Beneficiário não encontrado.");

            // Calculado ANTES de gravar: se a consulta falhar, nada foi registrado.
            const alert = await this.recipientService.checkCrossPastoralAttendance(
                data.recipientId,
                activity.pastoralId
            );
            if (!alert.ok) return fail(alert.reason);
            crossPastoralAlert = alert.data;
        }

        const service = await this.serviceRepo.create(data);
        await this.audit(actor, "REGISTRAR_ATENDIMENTO", service.id);

        return ok({ service, crossPastoralAlert });
    }

    async listByActivity(activityId: number): Promise<Result<Service[]>> {
        return ok(await this.serviceRepo.findByActivity(activityId));
    }

    async listByRecipient(recipientId: number): Promise<Result<Service[]>> {
        return ok(await this.serviceRepo.findByRecipient(recipientId));
    }
}