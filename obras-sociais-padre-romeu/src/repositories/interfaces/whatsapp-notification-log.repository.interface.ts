import type { WhatsAppNotificationType, WhatsAppNotificationStatus } from "@/lib/whatsapp-types";

export interface CreateWhatsAppLogInput {
    recipientId: number;
    recipientName: string;
    phoneNumber: string;
    type: WhatsAppNotificationType;
    messageContent: string;
    status: WhatsAppNotificationStatus;
    errorMessage?: string;
    sentAt?: Date;
}

export interface IWhatsAppNotificationLogRepository {
    createLog(data: CreateWhatsAppLogInput): Promise<void>;
    findByRecipientId(recipientId: number): Promise<unknown[]>;
    findRecentLogs(limit?: number): Promise<unknown[]>;
}