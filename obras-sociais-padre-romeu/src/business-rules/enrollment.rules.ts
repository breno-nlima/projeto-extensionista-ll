import type { EnrollmentMode } from "@/business-rules/services-status.rules";

export type EnrollmentStatus = "ATIVO" | "EM_ESPERA" | "SUSPENSO" | "ENCERRADO";

const BRAZIL_OFFSET_MINUTES = -180;

function monthIndex(year: number, month: number): number {
  return year * 12 + month;
}

// Mês de um instante, no horário do Brasil.
function monthIndexBrazil(instant: Date): number {
    const d = new Date(instant.getTime() + BRAZIL_OFFSET_MINUTES * 60_000);
    return monthIndex(d.getUTCFullYear(), d.getUTCMonth());
}

// Mês de uma data "só dia" (coluna @db.Date, guardada em UTC).
function monthIndexDateOnly(date: Date): number {
    return monthIndex(date.getUTCFullYear(), date.getUTCMonth());
}

export function requiresEnrollment(mode: EnrollmentMode): boolean {
    return mode !== "FREE_DEMAND";
}

// ANNUAL: um ciclo por ano. Os demais modos usam 0 (sem ciclo).
export function cycleYearFor(mode: EnrollmentMode, now: Date): number {
    if (mode !== "ANNUAL") return 0;
    return new Date(now.getTime() + BRAZIL_OFFSET_MINUTES * 60_000).getUTCFullYear();
}

export function decideEnrollmentStatus(
    capacity: number | null,
    activeCount: number
): "ATIVO" | "EM_ESPERA" {
    return capacity === null || activeCount < capacity ? "ATIVO" : "EM_ESPERA";
}

// Quantos da fila podem ser promovidos agora.
export function slotsToFill(capacity: number | null, activeCount: number): number {
    if (capacity === null) return Number.MAX_SAFE_INTEGER;
    return Math.max(0, capacity - activeCount);
}

export interface AbsenceCheckInput {
    limit: number;
    justificationPreventsLoss: boolean;
    activeSince: Date; // instante em que a inscrição ficou ATIVA
    attendedServiceDates: Date[]; // atendimentos confirmados do beneficiário na pastoral
    justifiedMonths: Date[]; // meses justificados (data "só dia")
    now: Date;
}

// RN05: perdeu a vaga se os últimos `limit` meses FECHADOS (sem contar o atual)
// ficaram todos sem atendimento e sem justificativa válida. Só conta meses
// posteriores ao mês da ativação.
export function hasLostPlace(input: AbsenceCheckInput): boolean {
    if (input.limit < 1) return false;

    const current = monthIndexBrazil(input.now);
    const firstCountable = monthIndexBrazil(input.activeSince) + 1;
    const attended = new Set(input.attendedServiceDates.map(monthIndexBrazil));
    const justified = new Set(input.justifiedMonths.map(monthIndexDateOnly));

    for (let k = 1; k <= input.limit; k++) {
        const idx = current - k;
        if (idx < firstCountable) return false;
        if (attended.has(idx)) return false;
        if (input.justificationPreventsLoss && justified.has(idx)) return false;
    }
    return true;
}

// Primeiro dia do mês mais antigo da janela, como data "só dia" (UTC 00:00).
export function absenceWindowMonth(now: Date, limit: number): Date {
    const idx = monthIndexBrazil(now) - limit;
    const year = Math.floor(idx / 12);
    return new Date(Date.UTC(year, idx - year * 12, 1));
}

// Mesmo mês, como instante (meia-noite do Brasil), para filtrar atendimentos.
export function absenceWindowStart(now: Date, limit: number): Date {
    const d = absenceWindowMonth(now, limit);
    return new Date(d.getTime() - BRAZIL_OFFSET_MINUTES * 60_000);
}

// Normaliza para o primeiro dia do mês.
export function toMonthStart(date: Date): Date {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), 1));
}

// Devolve a mensagem de erro, ou null se a justificativa é válida.
export function validateJustification(month: Date, reason: string, now: Date): string | null {
    if (!reason.trim()) return "Informe o motivo da justificativa.";
    if (monthIndexDateOnly(month) > monthIndexBrazil(now))
        return "Não é possível justificar um mês futuro.";
    return null;
}