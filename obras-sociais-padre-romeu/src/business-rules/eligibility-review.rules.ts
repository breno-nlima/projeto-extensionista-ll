export type EligibilityResult = "ELEGIVEL" | "INELEGIVEL" | "PENDENTE";

export const REVIEW_INTERVAL_MONTHS = 12;

const BRAZIL_OFFSET_MINUTES = -180;

// Data de hoje no Brasil (UTC-3), no formato AAAA-MM-DD.
function todayInBrazil(now: Date): string {
  return new Date(now.getTime() + BRAZIL_OFFSET_MINUTES * 60_000).toISOString().slice(0, 10);
}

function addMonthsUtc(date: Date, months: number): Date {
    const year = date.getUTCFullYear();
    const month = date.getUTCMonth() + months;
    const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    return new Date(Date.UTC(year, month, Math.min(date.getUTCDate(), lastDay)));
}

// RN15: o prazo conta da última revisão; sem revisão, conta do cadastro.
export function nextReviewDueDate(lastReviewedAt: Date | null, registrationDate: Date): Date {
    return addMonthsUtc(lastReviewedAt ?? registrationDate, REVIEW_INTERVAL_MONTHS);
}

export function isReviewOverdue(dueDate: Date, now: Date): boolean {
    return dueDate.toISOString().slice(0, 10) <= todayInBrazil(now);
}

// Devolve a mensagem de erro, ou null se a revisão é válida.
export function validateReview(
    input: { reviewedAt: Date; result: EligibilityResult; observations?: string },
    now: Date
): string | null {
    if (input.reviewedAt.toISOString().slice(0, 10) > todayInBrazil(now))
        return "A data da revisão não pode ser futura.";
    if (input.result === "INELEGIVEL" && !input.observations?.trim())
        return "Informe a observação (motivo) quando o resultado for inelegível.";
    return null;
}