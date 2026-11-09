import type {
    IPerformanceRepository,
    CreatePerformanceInput,
    Performance,
} from "@/repositories/interfaces/performance.repository.interface";
import type { IAgentRepository } from "@/repositories/interfaces/agent.repository.interface";
import type { IPastoralRepository } from "@/repositories/interfaces/pastoral.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import { canManagePastoralMembers } from "@/business-rules/acess-control.rules";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Result, type Actor } from "@/services/result";

export class PerformanceService {
    constructor(
        private readonly performanceRepo: IPerformanceRepository,
        private readonly agentRepo: IAgentRepository,
        private readonly pastoralRepo: IPastoralRepository,
        private readonly auditRepo: IAuditLogRepository
    ) {}

    // Inclui o agente na pastoral. Se ele já atuou e saiu, reativa a linha antiga.
    async join(actor: Actor, data: CreatePerformanceInput): Promise<Result<Performance>> {
        if (!canManagePastoralMembers(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem incluir agentes em uma pastoral.");
        }
        if (Number.isNaN(data.startDate.getTime())) return fail("VALIDATION", "Data de início inválida.");
        if (!(await this.agentRepo.findById(data.agentId))) return fail("NOT_FOUND", "Agente não encontrado.");
        if (!(await this.pastoralRepo.findById(data.pastoralId))) {
            return fail("NOT_FOUND", "Pastoral não encontrada.");
        }

        const existing = await this.performanceRepo.findByKey(data.agentId, data.pastoralId);
        if (existing && existing.endDate === null) {
            return fail("CONFLICT", "Este agente já atua nesta pastoral.");
        }

        const performance = existing
            ? await this.performanceRepo.reactivate(data.agentId, data.pastoralId, {
                    startDate: data.startDate,
                    roleInPastoral: data.roleInPastoral,
                })
            : await this.performanceRepo.create(data);

        // O log só guarda um id numérico; a pastoral vai no texto da ação.
        const acao = existing ? "REATIVAR_NA_PASTORAL" : "ENTRAR_NA_PASTORAL";
        await auditSafely(this.auditRepo, actor, `${acao} (pastoral ${data.pastoralId})`, "performance", data.agentId);
        return ok(performance);
    }

    async leave(actor: Actor, agentId: number, pastoralId: number): Promise<Result<Performance>> {
        if (!canManagePastoralMembers(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem retirar agentes de uma pastoral.");
        }

        const existing = await this.performanceRepo.findByKey(agentId, pastoralId);
        if (!existing || existing.endDate !== null) {
            return fail("CONFLICT", "Este agente não atua nesta pastoral.");
        }

        const finished = await this.performanceRepo.finish(agentId, pastoralId);
        await auditSafely(this.auditRepo, actor, `SAIR_DA_PASTORAL (pastoral ${pastoralId})`, "performance", agentId);
        return ok(finished);
    }
}