import type { IEmailSender, EmailMessage } from "@/services/interfaces/email-sender";

export class ConsoleEmailSender implements IEmailSender {
    async send(message: EmailMessage): Promise<void> {
        console.log(
            `\n--- E-mail (modo desenvolvimento, NÃO enviado) ---\n` +
                `Para: ${message.to}\nAssunto: ${message.subject}\n\n${message.text}\n---\n`
        );
    }
}