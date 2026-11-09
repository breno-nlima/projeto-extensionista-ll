import type {
    IAgentRepository,
    CreateAgentInput,
    UpdateAgentInput,
    Agent,
} from "@/repositories/interfaces/agent.repository.interface";
import type { ICredentialRepository } from "@/repositories/interfaces/credential.repository.interface";
import type { IPastoralRepository } from "@/repositories/interfaces/pastoral.repository.interface";
import type { IActivityRepository } from "@/repositories/interfaces/activity.repository.interface";
import type { IPerformanceRepository } from "@/repositories/interfaces/performance.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { IUnitOfWork } from "@/services/interfaces/unit-of-work";
import type { AuthService } from "@/services/auth.service";
import {
    canDeleteRecord,
    canChangeAccessLevel,
    canViewAgentDetails,
    canManageAgentAccounts,
} from "@/business-rules/acess-control.rules";
import { validateAgentFields, wouldLeaveNoCoordinator } from "@/business-rules/agent.rules";
import { validateCpfFormat } from "@/business-rules/recipient.rules";
import { normalizeEmail, validateEmailFormat } from "@/business-rules/auth.rules";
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
        private readonly credentialRepo: ICredentialRepository,
        private readonly pastoralRepo: IPastoralRepository,
        private readonly activityRepo: IActivityRepository,
        private readonly performanceRepo: IPerformanceRepository,
        private readonly authService: AuthService,
        private readonly uow: IUnitOfWork,
        private readonly auditRepo: IAuditLogRepository
    ) {}

    async create(
        actor: Actor,
        data: CreateAgentInput
    ): Promise<Result<{ userId: number; inviteSent: boolean; inviteError?: string }>> {
        if (!canManageAgentAccounts(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem cadastrar agentes.");
        }

        const cpfCheck = validateCpfFormat(data.cpf);
        if (!cpfCheck.valid) return fail("VALIDATION", cpfCheck.reason);
        const fieldsCheck = validateAgentFields(data);
        if (!fieldsCheck.valid) return fail("VALIDATION", fieldsCheck.reason);

        // O e-mail é o login do agente, então é obrigatório.
        if (!data.email) {
            return fail("VALIDATION", "O e-mail é obrigatório para agentes (é o login do sistema).");
        }
        const email = normalizeEmail(data.email);
        const emailCheck = validateEmailFormat(email);
        if (!emailCheck.valid) return fail("VALIDATION", emailCheck.reason);

        const result = await this.uow.run<Result<{ userId: number }>>(
            async ({ userRepo, agentRepo, credentialRepo }) => {
                if (await userRepo.findByCpf(data.cpf)) {
                    return fail("CONFLICT", "Já existe um cadastro com este CPF.");
                }
                if (await credentialRepo.findCredentialsByEmail(email)) {
                    return fail("CONFLICT", "Já existe um agente com este e-mail.");
                }
                const created = await agentRepo.create({ ...data, email });
                return ok({ userId: created.userId });
            }
        );
        if (!result.ok) return result;

        await auditSafely(this.auditRepo, actor, "CRIAR_AGENTE", "agent", result.data.userId);

        // O agente já existe; se o e-mail falhar, o coordenador reenvia o convite depois.
        const invite = await this.authService.deliverInvite(result.data.userId);
        return ok({
            userId: result.data.userId,
            inviteSent: invite.ok,
            inviteError: invite.ok ? undefined : invite.reason,
        });
    }

    async getById(actor: Actor, userId: number): Promise<Result<AgentView>> {
        const agent = await this.agentRepo.findById(userId);
        if (!agent) return fail("NOT_FOUND", "Agente não encontrado.");
        return ok(toView(actor, agent));
    }

    async list(actor: Actor): Promise<Result<AgentView[]>> {
        const all = await this.agentRepo.findAll();
        return ok(all.map((agent) => toView(actor, agent)));
    }

    async update(actor: Actor, userId: number, data: UpdateAgentInput): Promise<Result<{ userId: number }>> {
        const fieldsCheck = validateAgentFields(data);
        if (!fieldsCheck.valid) return fail("VALIDATION", fieldsCheck.reason);

        const existing = await this.agentRepo.findById(userId);
        if (!existing) return fail("NOT_FOUND", "Agente não encontrado.");

        // Só conta como mudança se o valor for diferente do atual (formulários mandam tudo).
        const levelChanged = data.accessLevel !== undefined && data.accessLevel !== existing.accessLevel;
        if (levelChanged) {
            if (!canChangeAccessLevel(actor.accessLevel)) {
                return fail("FORBIDDEN", "Apenas coordenadores podem alterar o nível de acesso.");
            }
            const all = await this.agentRepo.findAll();
            if (wouldLeaveNoCoordinator(all, userId, data.accessLevel!)) {
                return fail("CONFLICT", "Não é possível rebaixar o único coordenador do sistema.");
            }
        }

        let dataToSave: UpdateAgentInput = data;
        let emailChanged = false;

        if (data.email !== undefined) {
            const email = normalizeEmail(data.email);
            emailChanged = email !== (existing.user.email ?? "").toLowerCase();

            if (emailChanged) {
                // O e-mail é a identidade de login: só o próprio agente ou um coordenador altera.
                if (!canManageAgentAccounts(actor.accessLevel) && actor.userId !== userId) {
                    return fail("FORBIDDEN", "Apenas o próprio agente ou um coordenador pode alterar o e-mail.");
                }
                const emailCheck = validateEmailFormat(email);
                if (!emailCheck.valid) return fail("VALIDATION", emailCheck.reason);

                const owner = await this.credentialRepo.findCredentialsByEmail(email);
                if (owner && owner.userId !== userId) {
                    return fail("CONFLICT", "Já existe um agente com este e-mail.");
                }
            }
            dataToSave = { ...data, email };
        }

        await this.agentRepo.update(userId, dataToSave);
        if (emailChanged) await this.authService.handleEmailChanged(userId);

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
            return fail("FORBIDDEN", "Apenas coordenadores podem excluir agentes.");
        }
        if (!(await this.agentRepo.findById(userId))) return fail("NOT_FOUND", "Agente não encontrado.");

        const all = await this.agentRepo.findAll();
        if (wouldLeaveNoCoordinator(all, userId, null)) {
            return fail("CONFLICT", "Não é possível excluir o único coordenador do sistema.");
        }

        const [performances, pastorals, hasActivities] = await Promise.all([
            this.performanceRepo.findByAgent(userId),
            this.pastoralRepo.findAll(),
            this.activityRepo.existsByResponsibleAgent(userId),
        ]);
        const coordinatesPastoral = pastorals.some((p) => p.coordinatorId === userId);
        if (performances.length > 0 || coordinatesPastoral || hasActivities) {
            return fail(
                "CONFLICT",
                "Não é possível excluir um agente com atuação, coordenação ou atividades vinculadas."
            );
        }

        const result = await this.uow.run<Result<{ userId: number }>>(async ({ agentRepo }) => {
            await agentRepo.delete(userId);
            return ok({ userId });
        });

        if (result.ok) await auditSafely(this.auditRepo, actor, "EXCLUIR_AGENTE", "agent", userId);
        return result;
    }
}