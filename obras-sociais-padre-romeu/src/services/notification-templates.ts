import type { ReminderKind } from "@/business-rules/notification.rules";

const TIME_ZONE = "America/Sao_Paulo";

export interface ReminderMessageInput {
    recipientName: string;
    activityTitle: string;
    pastoralName: string;
    dateTime: Date;
    location: string | null;
    kind: ReminderKind;
}

export function buildReminderMessage(input: ReminderMessageInput): string {
    const firstName = input.recipientName.trim().split(/\s+/)[0];
    const time = new Intl.DateTimeFormat("pt-BR", {
        timeZone: TIME_ZONE,
        hour: "2-digit",
        minute: "2-digit",
    }).format(input.dateTime);
    const date = new Intl.DateTimeFormat("pt-BR", {
        timeZone: TIME_ZONE,
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
    }).format(input.dateTime);

    const when: Record<ReminderKind, string> = {
        "D-3": `Em 3 dias (${date})`,
        "D-2": `Em 2 dias (${date})`,
        "D-1": `Amanhã (${date})`,
        "D-0": "Hoje",
    };

    const where = input.location ? `, em ${input.location}` : "";
    return [
        `Olá, ${firstName}! Aqui é das Obras Sociais Padre Romeu.`,
        `${when[input.kind]}: ${input.activityTitle} (${input.pastoralName}), às ${time}${where}.`,
        "Para deixar de receber estes avisos, fale com a nossa equipe.",
    ].join("\n");
}