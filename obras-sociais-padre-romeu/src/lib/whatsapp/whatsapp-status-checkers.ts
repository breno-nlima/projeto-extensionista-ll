import type { IWhatsappStatusChecker } from "@/services/interfaces/whatsapp-status";

export class ConsoleWhatsappStatusChecker implements IWhatsappStatusChecker {
    async check() {
        return { state: "CONSOLE", connected: false }; // desenvolvimento: nada é enviado de verdade
    }
}

export class EvolutionStatusChecker implements IWhatsappStatusChecker {
    async check(): Promise<{ state: string; connected: boolean }> {
        const baseUrl = (process.env.EVOLUTION_API_URL ?? "").replace(/\/+$/, "");
        const apiKey = process.env.EVOLUTION_API_KEY ?? "";
        const instance = process.env.EVOLUTION_INSTANCE ?? "";
        if (!baseUrl || !apiKey || !instance) return { state: "DISCONNECTED", connected: false };

        try {
            const response = await fetch(`${baseUrl}/instance/connectionState/${instance}`, {
                headers: { apikey: apiKey },
            });
            if (!response.ok) return { state: "ERROR", connected: false };

            const data = await response.json().catch(() => ({}));
            const state: string = data?.instance?.state ?? data?.state ?? "unknown";
            return { state, connected: state.toLowerCase() === "open" };
        } catch {
            return { state: "UNREACHABLE", connected: false };
        }
    }
}