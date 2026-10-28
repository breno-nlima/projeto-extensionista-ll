import type {
    IAgentRepository,
    CreateAgentInput,
    UpdateAgentInput,
    Agent,
} from "@/repositories/interfaces/agent.repository.interface";
import type { IPastoralRepository } from "@/repositories/interfaces/pastoral.repository.interface";
import type { IActivityRepository } from "@/repositories/interfaces/activity.repository.interface";
import type { IPerformanceRepository } from "@/repositories/interfaces/performance.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { IUnitOfWork } from "@/services/interfaces/unit-of-work";
import {
    canDeleteRecord,
    canChangeAccessLevel,
    canViewAgentDetails,
} from "@/business-rules/acess-control.rules";
import { validateAgentFields, wouldLeaveNoCoordinator } from "@/business-rules/agent.rules";
import { validateCpfFormat } from "@/business-rules/recipient.rules";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Result, type Actor } from "@/services/result";

export type AgentSummary = {
    userId: number;
    name: string;
    role: string | null;
    areaOfWork: string | null;
};

export type AgentView =
    | { visibility: "FULL"; data: Agent }
    | { visibility: "SUMMARY"; data: AgentSummary };

function toView(actor: Actor, agent: Agent): AgentView {
    const canSeeAll = canViewAgentDetails(actor.accessLevel) || actor.userId === agent.userId;
    if (canSeeAll) return { visibility: "FULL", data: agent };
    return {
        visibility: "SUMMARY",
        data: {
            userId: agent.userId,
            name: agent.user.name,
            role: agent.role,
            areaOfWork: agent.areaOfWork,
        },
    };
}

export class AgentService {
    constructor(
        private readonly agentRepo: IAgentRepository,
        private readonly pastoralRepo: IPastoralRepository,
        private readonly activityRepo: IActivityRepository,
        private readonly performanceRepo: IPerformanceRepository,
        private readonly uow: IUnitOfWork,
        private readonly auditRepo: IAuditLogRepository
    ) {}

    async create(actor: Actor, data: CreateAgentInput): Promise<Result<{ userId: number }>> {
        const cpfCheck = validateCpfFormat(data.cpf);
        if (!cpfCheck.valid) return fail(cpfCheck.reason);
        const fieldsCheck = validateAgentFields(data);
        if (!fieldsCheck.valid) return fail(fieldsCheck.reason);

        // Sem esta trava, qualquer agente criaria um coordenador e escalaria o próprio acesso.
        if (
            data.accessLevel !== undefined &&
            data.accessLevel !== "AGENTE" &&
            !canChangeAccessLevel(actor.accessLevel)
        ) {
            return fail("Apenas coordenadores podem definir o nível de acesso.");
        }

        const result = await this.uow.run<Result<{ userId: number }>>(async ({ userRepo, agentRepo }) => {
            if (await userRepo.findByCpf(data.cpf)) return fail("Já existe um cadastro com este CPF.");
            const created = await agentRepo.create(data);
            return ok({ userId: created.userId });
        });

        if (result.ok) await auditSafely(this.auditRepo, actor, "CRIAR_AGENTE", "agent", result.data.userId);
        return result;
    }

    async getById(actor: Actor, userId: number): Promise<Result<AgentView>> {
        const agent = await this.agentRepo.findById(userId);
        if (!agent) return fail("Agente não encontrado.");
        return ok(toView(actor, agent));
    }

    async list(actor: Actor): Promise<Result<AgentView[]>> {
        const all = await this.agentRepo.findAll();
        return ok(all.map((agent) => toView(actor, agent)));
    }

    async update(actor: Actor, userId: number, data: UpdateAgentInput): Promise<Result<{ userId: number }>> {
        const fieldsCheck = validateAgentFields(data);
        if (!fieldsCheck.valid) return fail(fieldsCheck.reason);

        const existing = await this.agentRepo.findById(userId);
        if (!existing) return fail("Agente não encontrado.");

        // Só conta como mudança se o valor for diferente do atual (formulários mandam tudo).
        const levelChanged = data.accessLevel !== undefined && data.accessLevel !== existing.accessLevel;
        if (levelChanged) {
            if (!canChangeAccessLevel(actor.accessLevel)) {
                return fail("Apenas coordenadores podem alterar o nível de acesso.");
            }
            const all = await this.agentRepo.findAll();
            if (wouldLeaveNoCoordinator(all, userId, data.accessLevel!)) {
                return fail("Não é possível rebaixar o único coordenador do sistema.");
            }
        }

        await this.agentRepo.update(userId, data);
        await auditSafely(this.auditRepo, actor, "ATUALIZAR_AGENTE", "agent", userId);
        if (levelChanged) {
            await auditSafely(
                this.auditRepo,
                actor,
                `ALTERAR_NIVEL_DE_ACESSO (${existing.accessLevel} -> ${data.accessLevel})`,
                "agent",
                userId
            );
        }
        return ok({ userId });
    }

    async delete(actor: Actor, userId: number): Promise<Result<{ userId: number }>> {
        if (!canDeleteRecord(actor.accessLevel)) {
            return fail("Apenas coordenadores podem excluir agentes.");
        }
        if (!(await this.agentRepo.findById(userId))) return fail("Agente não encontrado.");

        const all = await this.agentRepo.findAll();
        if (wouldLeaveNoCoordinator(all, userId, null)) {
            return fail("Não é possível excluir o único coordenador do sistema.");
        }

        const [performances, pastorals, hasActivities] = await Promise.all([
            this.performanceRepo.findByAgent(userId),
            this.pastoralRepo.findAll(),
            this.activityRepo.existsByResponsibleAgent(userId),
        ]);
        const coordinatesPastoral = pastorals.some((p) => p.coordinatorId === userId);
        if (performances.length > 0 || coordinatesPastoral || hasActivities) {
            return fail("Não é possível excluir um agente com atuação, coordenação ou atividades vinculadas.");
        }

        const result = await this.uow.run<Result<{ userId: number }>>(async ({ agentRepo }) => {
            await agentRepo.delete(userId);
            return ok({ userId });
        });

        if (result.ok) await auditSafely(this.auditRepo, actor, "EXCLUIR_AGENTE", "agent", userId);
        return result;
    }
}