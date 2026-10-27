import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { Actor } from "@/services/result";

// Chamado DEPOIS do commit: se o log falhar, a operação já aconteceu,
// então só registramos a falha em vez de devolver erro ao usuário.
export async function auditSafely(
    auditRepo: IAuditLogRepository,
    actor: Actor,
    acao: string,
    entidadeAfetada: string,
    entidadeIdAfetado: number
): Promise<void> {
    try {
        await auditRepo.register({ usuarioId: actor.userId, acao, entidadeAfetada, entidadeIdAfetado });
    } catch (error) {
        console.error(`Falha ao registrar auditoria (${acao}, ${entidadeAfetada} ${entidadeIdAfetado})`, error);
    }
}