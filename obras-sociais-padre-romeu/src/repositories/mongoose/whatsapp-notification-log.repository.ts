import { connectMongo } from "@/lib/mongoose";
import { WhatsAppNotificationLog } from "@/models/WhatsAppNotificationLog";
import type {
    CreateWhatsAppLogInput,
    IWhatsAppNotificationLogRepository,
} from "@/repositories/interfaces/whatsapp-notification-log.repository.interface";

export class WhatsAppNotificationLogRepository implements IWhatsAppNotificationLogRepository {
    // O log nunca derruba o envio: se o Mongo falhar, só registra no console.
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
        return WhatsAppNotificationLog.find({ recipientId }).sort({ createdAt: -1 }).lean();
    }

    async findRecentLogs(limit = 50): Promise<unknown[]> {
        await connectMongo();
        return WhatsAppNotificationLog.find().sort({ createdAt: -1 }).limit(limit).lean();
    }
}