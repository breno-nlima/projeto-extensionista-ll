export interface IWhatsappSender {
    // `phone` já normalizado (55 + DDD + número). Lança erro se não conseguir enviar.
    send(phone: string, text: string): Promise<void>;
}