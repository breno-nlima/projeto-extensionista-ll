import type {
    IActivityRepository,
    CreateActivityInput,
    Activity,
    UpdateActivityInput,
} from "@/repositories/interfaces/activity.repository.interface";
import type { IPastoralRepository } from "@/repositories/interfaces/pastoral.repository.interface";
import type { IAgentRepository } from "@/repositories/interfaces/agent.repository.interface";
import type { IServiceRepository } from "@/repositories/interfaces/service.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import { canDeleteRecord } from "@/business-rules/acess-control.rules";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Result, type Actor } from "@/services/result";

export class ActivityService {
    constructor(
        private readonly activityRepo: IActivityRepository,
        private readonly pastoralRepo: IPastoralRepository,
        private readonly agentRepo: IAgentRepository,
        private readonly serviceRepo: IServiceRepository,
        private readonly auditRepo: IAuditLogRepository
    ) {}

    async create(actor: Actor, data: CreateActivityInput): Promise<Result<Activity>> {
        if (!data.title.trim()) return fail("O título da atividade é obrigatório.");
        if (Number.isNaN(data.dateTime.getTime())) return fail("Data e hora da atividade inválidas.");
        if (!(await this.pastoralRepo.findById(data.pastoralId))) return fail("Pastoral não encontrada.");
        if (!(await this.agentRepo.findById(data.responsibleAgentId))) {
            return fail("Agente responsável não encontrado.");
        }

        const created = await this.activityRepo.create(data);
        await auditSafely(this.auditRepo, actor, "CRIAR_ATIVIDADE", "activity", created.id);
        return ok(created);
    }

    async getById(id: number): Promise<Result<Activity>> {
        const activity = await this.activityRepo.findById(id);
        if (!activity) return fail("Atividade não encontrada.");
        return ok(activity);
    }

    async listByPastoral(pastoralId: number): Promise<Result<Activity[]>> {
        return ok(await this.activityRepo.findByPastoral(pastoralId));
    }

    async update(actor: Actor, id: number, data: UpdateActivityInput): Promise<Result<Activity>> {
    if (data.title !== undefined && !data.title.trim()) {
        return fail("O título da atividade não pode ficar em branco.");
    }
    if (data.dateTime !== undefined && Number.isNaN(data.dateTime.getTime())) {
        return fail("Data e hora da atividade inválidas.");
    }
    if (!(await this.activityRepo.findById(id))) return fail("Atividade não encontrada.");
    if (data.responsibleAgentId !== undefined && !(await this.agentRepo.findById(data.responsibleAgentId))) {
        return fail("Agente responsável não encontrado.");
    }

    const updated = await this.activityRepo.update(id, data);
    await auditSafely(this.auditRepo, actor, "ATUALIZAR_ATIVIDADE", "activity", id);
    return ok(updated);
}

    async delete(actor: Actor, id: number): Promise<Result<{ id: number }>> {
        if (!canDeleteRecord(actor.accessLevel)) {
            return fail("Apenas coordenadores podem excluir atividades.");
        }
        if (!(await this.activityRepo.findById(id))) return fail("Atividade não encontrada.");

        const services = await this.serviceRepo.findByActivity(id);
        if (services.length > 0) {
            return fail("Não é possível excluir uma atividade que já tem atendimentos registrados.");
        }

        await this.activityRepo.delete(id);
        await auditSafely(this.auditRepo, actor, "EXCLUIR_ATIVIDADE", "activity", id);
        return ok({ id });
    }
}