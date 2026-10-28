import type { AgentAccessLevel } from "@/business-rules/acess-control.rules";

export type AgentValidationResult = { valid: true } | { valid: false; reason: string };

export function validateAgentFields(fields: { name?: string; joinDate?: Date }): AgentValidationResult {
    if (fields.name !== undefined && !fields.name.trim()) {
        return { valid: false, reason: "O nome do agente é obrigatório." };
    }
    if (fields.joinDate !== undefined && Number.isNaN(fields.joinDate.getTime())) {
        return { valid: false, reason: "Data de ingresso inválida." };
    }
    return { valid: true };
}

export function wouldLeaveNoCoordinator(
    agents: { userId: number; accessLevel: AgentAccessLevel }[],
    targetUserId: number,
    newLevel: AgentAccessLevel | null
): boolean {
    if (newLevel === "COORDENADOR") return false;
    const coordinators = agents.filter((a) => a.accessLevel === "COORDENADOR");
    return coordinators.length === 1 && coordinators[0].userId === targetUserId;
}