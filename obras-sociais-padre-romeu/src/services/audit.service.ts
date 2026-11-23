import type { IAuditLogRepository, AuditLog } from "@/repositories/interfaces/audit-log.repository.interface";
import { canViewAuditLog } from "@/business-rules/acess-control.rules";
import { ok, fail, type Result, type Actor } from "@/services/result";

export class AuditService {
    constructor(private readonly auditRepo: IAuditLogRepository) {}

    // Ações registradas por um agente, da mais recente para a mais antiga.
    async listByUser(actor: Actor, userId: number): Promise<Result<AuditLog[]>> {
        if (!canViewAuditLog(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem consultar o log de auditoria.");
        }
        return ok(await this.auditRepo.findByUser(userId));
    }
}