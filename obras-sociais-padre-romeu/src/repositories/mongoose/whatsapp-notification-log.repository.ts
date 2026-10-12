import { connectMongo } from "@/lib/mongoose";
import {
  WhatsAppNotificationLog,
  type WhatsAppNotificationType,
  type WhatsAppNotificationStatus,
} from "@/models/WhatsAppNotificationLog";

export interface CreateWhatsAppLogInput {
  recipientId: number;
  recipientName: string;
  phoneNumber: string;
  type: WhatsAppNotificationType;
  messageContent: string;
  status: WhatsAppNotificationStatus;
  evolutionMessageId?: string;
  errorMessage?: string;
  sentAt?: Date;
}

export interface IWhatsAppNotificationLogRepository {
  createLog(data: CreateWhatsAppLogInput): Promise<void>;
  findByRecipientId(recipientId: number): Promise<unknown[]>;
  findRecentLogs(limit?: number): Promise<unknown[]>;
}

export class WhatsAppNotificationLogRepository
  implements IWhatsAppNotificationLogRepository
{
  async createLog(data: CreateWhatsAppLogInput): Promise<void> {
    try {
      await connectMongo();
      await WhatsAppNotificationLog.create(data);
    } catch (err) {
      console.error("[WhatsAppNotificationLogRepository] Erro ao salvar log:", err);
    }
  }

  async findByRecipientId(recipientId: number): Promise<unknown[]> {
    await connectMongo();
    return WhatsAppNotificationLog.find({ recipientId })
      .sort({ createdAt: -1 })
      .lean();
  }

  async findRecentLogs(limit = 50): Promise<unknown[]> {
    await connectMongo();
    return WhatsAppNotificationLog.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
  }
}

export const whatsAppNotificationLogRepository =
  new WhatsAppNotificationLogRepository();
