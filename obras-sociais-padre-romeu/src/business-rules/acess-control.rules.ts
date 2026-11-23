// RN02 — visibilidade de dados em camadas, conforme o papel de quem pede.
// Regra pura: decide o que PODE ser mostrado, não busca nada no banco.

export type AgentAccessLevel = "AGENTE" | "COORDENADOR" | "EQUIPE_MEDICA";

export type RecipientVisibilityLevel = "SUMMARY" | "FULL"

/**
 * RN02 — Decide se quem pede o dado vê o Recipient completo (documento,
 * situação/risco de vulnerabilidade) ou só o resumo público (nome, CPF, endereço).
 *
 * Nota: hoje EQUIPE_MEDICA equivale a FULL porque ainda não existe um campo
 * de prontuário separado no schema. Quando existir, essa função precisa
 * ganhar um terceiro nível — ver RN02 no documento de regras de negócio.
 */
export function resolveRecipientVisibility(
    accessLevel: AgentAccessLevel
): RecipientVisibilityLevel {
    if (accessLevel === "COORDENADOR" || accessLevel === "EQUIPE_MEDICA") {
        return "FULL";
    }
    return "SUMMARY";
}

export function canDeleteRecipient(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}

export function canDeleteRecord(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}

export function canViewPastoralMembers(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}

export function canViewFamilyIncome(accessLevel: AgentAccessLevel): boolean {
    return resolveRecipientVisibility(accessLevel) === "FULL";
}

export function canManagePastoralMembers(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}

export function canChangeAccessLevel(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}

export function canViewAgentDetails(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}

// Cadastrar agentes, enviar convites e alterar o e-mail de login de outros agentes.
export function canManageAgentAccounts(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}

export function canViewRiskReport(accessLevel: AgentAccessLevel): boolean {
    return resolveRecipientVisibility(accessLevel) === "FULL";
}

export function canBroadcastNotifications(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}

// O histórico de envios guarda telefone e texto das mensagens.
export function canViewMessageLogs(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}

export function canViewAuditLog(accessLevel: AgentAccessLevel): boolean {
    return accessLevel === "COORDENADOR";
}