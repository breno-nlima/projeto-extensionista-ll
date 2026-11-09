export type ReminderKind = "D-3" | "D-2" | "D-1" | "D-0";

const BRAZIL_OFFSET_MINUTES = -180;
const DAY_MS = 86_400_000;
const SEND_FROM_HOUR = 8;
const SEND_UNTIL_HOUR = 20;

// Número do dia no calendário do Brasil (dias desde 1970).
function brazilDay(instant: Date): number {
  return Math.floor((instant.getTime() + BRAZIL_OFFSET_MINUTES * 60_000) / DAY_MS);
}

// Primeiro instante (UTC) de um dia do Brasil.
function startOfBrazilDay(day: number): Date {
  return new Date(day * DAY_MS - BRAZIL_OFFSET_MINUTES * 60_000);
}

// RN18: avisa 3, 2 e 1 dia antes e no dia. Fora disso, não há aviso.
export function dueReminder(activityDateTime: Date, now: Date): ReminderKind | null {
    const diff = brazilDay(activityDateTime) - brazilDay(now);
    return diff >= 0 && diff <= 3 ? (`D-${diff}` as ReminderKind) : null;
}

// Intervalo de atividades que podem ter aviso hoje (hoje até daqui a 3 dias, inclusive).
export function reminderWindow(now: Date): { from: Date; to: Date } {
    const today = brazilDay(now);
    return {
        from: startOfBrazilDay(today),
        to: new Date(startOfBrazilDay(today + 4).getTime() - 1),
    };
}

// Não manda mensagem de madrugada.
export function isSendingHour(now: Date): boolean {
    const hour = new Date(now.getTime() + BRAZIL_OFFSET_MINUTES * 60_000).getUTCHours();
    return hour >= SEND_FROM_HOUR && hour < SEND_UNTIL_HOUR;
}

// Devolve o número no formato internacional (55 + DDD + número) ou null se não for um celular válido.
    export function normalizeBrazilianPhone(raw: string | null | undefined): string | null {
    if (!raw) return null;
    let digits = raw.replace(/\D/g, "");
    if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
        digits = digits.slice(2);
    }
    digits = digits.replace(/^0+/, "");
    if (digits.length !== 10 && digits.length !== 11) return null;

    const ddd = digits.slice(0, 2);
    const number = digits.slice(2);
    if (ddd[0] === "0") return null;
    if (number.length === 9 && number[0] !== "9") return null; // celular novo começa com 9
    if (number.length === 8 && !/[6-9]/.test(number[0])) return null; // começa com 2 a 5 = fixo
    return `55${digits}`;
}