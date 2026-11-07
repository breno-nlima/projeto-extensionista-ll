// RN08/RN09 — contar PESSOAS únicas atendidas, nunca número de atendimentos.
// Regra pura: recebe linhas cruas de Service (já filtradas por pastoral/mês
// pelo repository) e devolve a contagem de beneficiários distintos.

export type ServiceRecordForReport = {
    recipientId: number | null;
};

export function countUniqueRecipients(records: ServiceRecordForReport[]): number {
    const uniqueIds = new Set(
        records.map((r) => r.recipientId).filter((id): id is number => id !== null)
    );
    return uniqueIds.size;
}

// Atendimento sem cadastro (recipientId nulo, típico de Pão e Sopa) não entra na
// contagem de pessoas, mas precisa aparecer no relatório, senão ele subconta.
export type ReportCounts = {
    uniqueRecipients: number;
    totalServices: number;
    unregisteredServices: number;
};

export function summarizeServices(records: ServiceRecordForReport[]): ReportCounts {
    return {
        uniqueRecipients: countUniqueRecipients(records),
        totalServices: records.length,
        unregisteredServices: records.filter((r) => r.recipientId === null).length,
    };
}

// Intervalo do mês no fuso do Brasil (UTC-3), independente do fuso do servidor.
// Sem isso, um atendimento às 22h do dia 31 cairia no mês seguinte (já é dia 1º em UTC).
const BRAZIL_UTC_OFFSET_MINUTES = -180;

export type MonthValidationResult = { valid: true } | { valid: false; reason: string };

export function validateReportMonth(year: number, month: number): MonthValidationResult {
    if (!Number.isInteger(year) || year < 1000 || year > 9999) {
        return { valid: false, reason: "Ano inválido." };
    }
    if (!Number.isInteger(month) || month < 1 || month > 12) {
        return { valid: false, reason: "Mês inválido (use 1 a 12)." };
    }
    return { valid: true };
}

export function monthRange(
    year: number,
    month: number,
    offsetMinutes: number = BRAZIL_UTC_OFFSET_MINUTES
): { start: Date; end: Date } {
    const start = new Date(Date.UTC(year, month - 1, 1) - offsetMinutes * 60_000);
    const nextMonthStart = new Date(Date.UTC(year, month, 1) - offsetMinutes * 60_000);
    return { start, end: new Date(nextMonthStart.getTime() - 1) };
}

export function yearRange(
    year: number,
    offsetMinutes: number = BRAZIL_UTC_OFFSET_MINUTES
): { start: Date; end: Date } {
    const start = new Date(Date.UTC(year, 0, 1) - offsetMinutes * 60_000);
    const nextYearStart = new Date(Date.UTC(year + 1, 0, 1) - offsetMinutes * 60_000);
    return { start, end: new Date(nextYearStart.getTime() - 1) };
}

// Mês (1 a 12) de uma data, no fuso do Brasil.
export function monthOfDate(date: Date, offsetMinutes: number = BRAZIL_UTC_OFFSET_MINUTES): number {
    return new Date(date.getTime() + offsetMinutes * 60_000).getUTCMonth() + 1;
}

export type RiskBucket = "BAIXO" | "MEDIO" | "ALTO" | "NAO_CLASSIFICADO";
export type RiskCounts = Record<RiskBucket, number>;

export function countByRisk(
    recipientIds: number[],
    riskById: Map<number, "BAIXO" | "MEDIO" | "ALTO" | null>
): RiskCounts {
    const counts: RiskCounts = { BAIXO: 0, MEDIO: 0, ALTO: 0, NAO_CLASSIFICADO: 0 };
    for (const id of new Set(recipientIds)) {
        counts[riskById.get(id) ?? "NAO_CLASSIFICADO"] += 1;
    }
    return counts;
}