export type FamilyValidationResult = { valid: true } | { valid: false; reason: string };

// Serve para criar (nome sempre presente) e para atualizar (campos opcionais).
export function validateFamilyFields(fields: {
    responsibleName?: string;
    totalFamilyIncome?: number;
    memberCount?: number;
}): FamilyValidationResult {
    if (fields.responsibleName !== undefined && !fields.responsibleName.trim()) {
        return { valid: false, reason: "O nome do responsável pela família é obrigatório." };
    }
    if (fields.totalFamilyIncome !== undefined && fields.totalFamilyIncome < 0) {
        return { valid: false, reason: "A renda familiar não pode ser negativa." };
    }
    if (
        fields.memberCount !== undefined &&
        (!Number.isInteger(fields.memberCount) || fields.memberCount < 0)
    ) {
        return { valid: false, reason: "O número de membros deve ser um inteiro não negativo." };
    }
    return { valid: true };
}