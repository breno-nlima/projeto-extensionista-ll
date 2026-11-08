export interface PastoralConfigInput {
    capacity?: number | null;
    absenceLimitMonths?: number;
    serviceLimitPerActivity?: number | null;
}

function isPositiveInt(value: number): boolean {
  return Number.isInteger(value) && value >= 1;
}

// Devolve a mensagem de erro, ou null se a configuração é válida.
export function validatePastoralConfig(config: PastoralConfigInput): string | null {
    if (config.capacity != null && !isPositiveInt(config.capacity))
        return "O limite de vagas deve ser um número inteiro maior que zero.";
    if (config.serviceLimitPerActivity != null && !isPositiveInt(config.serviceLimitPerActivity))
        return "O limite de atendimentos por atividade deve ser um número inteiro maior que zero.";
    if (
        config.absenceLimitMonths !== undefined &&
        (!isPositiveInt(config.absenceLimitMonths) || config.absenceLimitMonths > 12)
    )
        return "O limite de faltas deve ficar entre 1 e 12 meses.";
    return null;
}

// Mexer em modo, vagas, faltas ou limite de atendimentos é decisão de coordenador.
export function touchesEnrollmentConfig(data: {
    enrollmentMode?: unknown;
    capacity?: unknown;
    absenceLimitMonths?: unknown;
    justificationPreventsLoss?: unknown;
    serviceLimitPerActivity?: unknown;
}): boolean {
    return (
        data.enrollmentMode !== undefined ||
        data.capacity !== undefined ||
        data.absenceLimitMonths !== undefined ||
        data.justificationPreventsLoss !== undefined ||
        data.serviceLimitPerActivity !== undefined
    );
}