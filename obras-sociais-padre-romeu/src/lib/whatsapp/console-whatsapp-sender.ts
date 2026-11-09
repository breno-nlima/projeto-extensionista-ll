import type { IWhatsappSender } from "@/services/interfaces/whatsapp-sender";

export class ConsoleWhatsappSender implements IWhatsappSender {
    async send(phone: string, text: string): Promise<void> {
        console.log(`[WhatsApp simulado] para ${phone}:\n${text}\n`);
    }
}