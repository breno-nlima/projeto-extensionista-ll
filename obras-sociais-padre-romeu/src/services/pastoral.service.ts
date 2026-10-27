import type {
    IPastoralRepository,
    CreatePastoralInput,
    UpdatePastoralInput,
    Pastoral,
} from "@/repositories/interfaces/pastoral.repository.interface";
import type { IAgentRepository } from "@/repositories/interfaces/agent.repository.interface";
import type { IActivityRepository } from "@/repositories/interfaces/activity.repository.interface";
import type { IPerformanceRepository, PastoralMember } from "@/repositories/interfaces/performance.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import { canDeleteRecord, canViewPastoralMembers } from "@/business-rules/acess-control.rules";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Result, type Actor } from "@/services/result";

export class PastoralService {
    constructor(
        private readonly pastoralRepo: IPastoralRepository,
        private readonly agentRepo: IAgentRepository,
        private readonly activityRepo: IActivityRepository,
        private readonly performanceRepo: IPerformanceRepository,
        private readonly auditRepo: IAuditLogRepository
    ) {}

    async create(actor: Actor, data: CreatePastoralInput): Promise<Result<Pastoral>> {
        if (!data.name.trim()) return fail("O nome da pastoral é obrigatório.");
        if (!(await this.agentRepo.findById(data.coordinatorId))) {
            return fail("Coordenador não encontrado.");
        }

        const created = await this.pastoralRepo.create(data);
        await auditSafely(this.auditRepo, actor, "CRIAR_PASTORAL", "pastoral", created.id);
        return ok(created);
    }

    async getById(id: number): Promise<Result<Pastoral>> {
        const pastoral = await this.pastoralRepo.findById(id);
        if (!pastoral) return fail("Pastoral não encontrada.");
        return ok(pastoral);
    }

    async listMembers(
    actor: Actor,
    pastoralId: number,
    activeOnly: boolean = true
    ): Promise<Result<PastoralMember[]>> {
        if (!canViewPastoralMembers(actor.accessLevel)) {
            return fail("Apenas coordenadores podem ver os integrantes da pastoral.");
        }
        if (!(await this.pastoralRepo.findById(pastoralId))) return fail("Pastoral não encontrada.");

        const members = await this.performanceRepo.findMembersByPastoral(pastoralId);
        return ok(activeOnly ? members.filter((m) => m.endDate === null) : members);
    }

    async list(): Promise<Result<Pastoral[]>> {
        return ok(await this.pastoralRepo.findAll());
    }

    async update(actor: Actor, id: number, data: UpdatePastoralInput): Promise<Result<Pastoral>> {
        if (data.name !== undefined && !data.name.trim()) {
            return fail("O nome da pastoral não pode ficar em branco.");
        }
        if (!(await this.pastoralRepo.findById(id))) return fail("Pastoral não encontrada.");
        if (data.coordinatorId !== undefined && !(await this.agentRepo.findById(data.coordinatorId))) {
            return fail("Coordenador não encontrado.");
        }

        const updated = await this.pastoralRepo.update(id, data);
        await auditSafely(this.auditRepo, actor, "ATUALIZAR_PASTORAL", "pastoral", id);
        return ok(updated);
    }

    async delete(actor: Actor, id: number): Promise<Result<{ id: number }>> {
        if (!canDeleteRecord(actor.accessLevel)) {
            return fail("Apenas coordenadores podem excluir pastorais.");
        }
        if (!(await this.pastoralRepo.findById(id))) return fail("Pastoral não encontrada.");

        // Evita o erro de chave estrangeira do banco com uma mensagem clara.
        const [activities, performances] = await Promise.all([
            this.activityRepo.findByPastoral(id),
            this.performanceRepo.findByPastoral(id),
        ]);
        if (activities.length > 0 || performances.length > 0) {
            return fail("Não é possível excluir uma pastoral com atividades ou agentes vinculados.");
        }

        await this.pastoralRepo.delete(id);
        await auditSafely(this.auditRepo, actor, "EXCLUIR_PASTORAL", "pastoral", id);
        return ok({ id });
    }
}