import type { IWhatsappSender } from "@/services/interfaces/whatsapp-sender";

export class EvolutionWhatsappSender implements IWhatsappSender {
    private readonly baseUrl: string;
    private readonly apiKey: string;
    private readonly instance: string;

    constructor(
        baseUrl = process.env.EVOLUTION_API_URL,
        apiKey = process.env.EVOLUTION_API_KEY,
        instance = process.env.EVOLUTION_INSTANCE
    ) {
        if (!baseUrl || !apiKey || !instance) {
            throw new Error("Defina EVOLUTION_API_URL, EVOLUTION_API_KEY e EVOLUTION_INSTANCE.");
        }
        this.baseUrl = baseUrl.replace(/\/+$/, "");
        this.apiKey = apiKey;
        this.instance = instance;
    }

    async send(phone: string, text: string): Promise<void> {
        const response = await fetch(`${this.baseUrl}/message/sendText/${this.instance}`, {
            method: "POST",
            headers: { "Content-Type": "application/json", apikey: this.apiKey },
            body: JSON.stringify({ number: phone, text }),
            signal: AbortSignal.timeout(15_000),
        });
        if (!response.ok) {
            throw new Error(`Evolution API respondeu ${response.status}.`);
        }
    }
}