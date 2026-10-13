// src/lib/whatsapp-types.ts
// Fonte única dos tipos de notificação, usada pela rota (zod) e pelo model (mongoose).

export const NOTIFICATION_TYPES = [
    "DOACAO_CESTA_BASICA",
    "DOACAO_PAO_SOPA",
    "DOACAO_ROUPAS_ITENS",
    "AGENDAMENTO_AMBULATORIO",
    "CURSO_CAPACITACAO",
    "COMUNICADO_GERAL",
] as const;

// Sem webhook, o status final possível é SENT (aceito pela Evolution) ou FAILED
export const NOTIFICATION_STATUSES = ["PENDING", "SENT", "FAILED"] as const;

export type WhatsAppNotificationType = (typeof NOTIFICATION_TYPES)[number];
export type WhatsAppNotificationStatus = (typeof NOTIFICATION_STATUSES)[number];