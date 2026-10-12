import mongoose, { Schema, models, model } from "mongoose";

export type WhatsAppNotificationType =
  | "DOACAO_CESTA_BASICA"
  | "DOACAO_PAO_SOPA"
  | "DOACAO_ROUPAS_ITENS"
  | "AGENDAMENTO_AMBULATORIO"
  | "CURSO_CAPACITACAO"
  | "COMUNICADO_GERAL";

export type WhatsAppNotificationStatus = "PENDING" | "SENT" | "FAILED";

export interface IWhatsAppNotificationLog {
  recipientId: number;
  recipientName: string;
  phoneNumber: string;
  type: WhatsAppNotificationType;
  messageContent: string;
  status: WhatsAppNotificationStatus;
  evolutionMessageId?: string;
  errorMessage?: string;
  sentAt?: Date;
  createdAt: Date;
}

const WhatsAppNotificationLogSchema = new Schema(
  {
    recipientId: { type: Number, required: true, index: true },
    recipientName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    type: {
      type: String,
      required: true,
      enum: [
        "DOACAO_CESTA_BASICA",
        "DOACAO_PAO_SOPA",
        "DOACAO_ROUPAS_ITENS",
        "AGENDAMENTO_AMBULATORIO",
        "CURSO_CAPACITACAO",
        "COMUNICADO_GERAL",
      ],
    },
    messageContent: { type: String, required: true },
    status: {
      type: String,
      required: true,
      enum: ["PENDING", "SENT", "FAILED"],
      default: "PENDING",
      index: true,
    },
    evolutionMessageId: { type: String },
    errorMessage: { type: String },
    sentAt: { type: Date },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: "whatsapp_notification_log" }
);

export const WhatsAppNotificationLog =
  models.WhatsAppNotificationLog ??
  model("WhatsAppNotificationLog", WhatsAppNotificationLogSchema);
