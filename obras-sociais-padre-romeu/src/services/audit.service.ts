import type { IAuditLogRepository, AuditLog } from "@/repositories/interfaces/audit-log.repository.interface";
import { canViewAuditLog } from "@/business-rules/acess-control.rules";
import { ok, fail, type Result, type Actor } from "@/services/result";

export const AUDIT_DEFAULT_LIMIT = 50;
export const AUDIT_MAX_LIMIT = 200;

export class AuditService {
    constructor(private readonly auditRepo: IAuditLogRepository) {}

    async listByUser(
        actor: Actor,
        userId: number,
        options: { limit?: number; before?: Date } = {}
    ): Promise<Result<{ items: AuditLog[]; nextBefore: string | null }>> {
        if (!canViewAuditLog(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem consultar o log de auditoria.");
        }
        const limit = Math.min(Math.max(options.limit ?? AUDIT_DEFAULT_LIMIT, 1), AUDIT_MAX_LIMIT);

        // Pede um a mais para saber se existe próxima página.
        const rows = await this.auditRepo.findByUser(userId, { limit: limit + 1, before: options.before });
        const hasMore = rows.length > limit;
        const items = hasMore ? rows.slice(0, limit) : rows;
        const last = items[items.length - 1];

        return ok({ items, nextBefore: hasMore && last ? last.dataHora.toISOString() : null });
    }
}