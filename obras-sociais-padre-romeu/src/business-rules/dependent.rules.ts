export type DependentValidationResult = { valid: true } | { valid: false; reason: string };

export function validateDependentFields(
    fields: { name?: string; birthDate?: Date },
    now: Date = new Date()
): DependentValidationResult {
    if (fields.name !== undefined && !fields.name.trim()) {
        return { valid: false, reason: "O nome do dependente é obrigatório." };
    }
    if (fields.birthDate !== undefined) {
        if (Number.isNaN(fields.birthDate.getTime())) {
            return { valid: false, reason: "Data de nascimento inválida." };
        }
        if (fields.birthDate.getTime() > now.getTime()) {
            return { valid: false, reason: "A data de nascimento não pode estar no futuro." };
        }
    }
    return { valid: true };
}