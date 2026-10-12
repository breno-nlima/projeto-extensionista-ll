import type {
  IEvolutionApiClient,
  SendTextMessageParams,
  SendEvolutionMessageResult,
} from "./interfaces/evolution-api.interface";

/**
 * Normaliza número de telefone brasileiro para o padrão WhatsApp internacional (DDI + DDD + Número)
 * Ex: "(81) 98765-4321" -> "5581987654321"
 */
export function formatToWhatsAppNumber(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (!digits) return "";

  // Se já tiver DDI do Brasil (55) e tamanho condizente (12 ou 13 dígitos)
  if (digits.startsWith("55") && (digits.length === 12 || digits.length === 13)) {
    return digits;
  }

  // DDD + 8 ou 9 dígitos (10 ou 11 dígitos no total)
  if (digits.length === 10 || digits.length === 11) {
    return `55${digits}`;
  }

  // Fallback retornando os dígitos limpos
  return digits;
}

export class EvolutionApiClient implements IEvolutionApiClient {
  private baseUrl: string;
  private apiKey: string;
  private instanceName: string;

  constructor() {
    this.baseUrl = (process.env.EVOLUTION_API_URL ?? "").replace(/\/+$/, "");
    this.apiKey = process.env.EVOLUTION_API_KEY ?? "";
    this.instanceName = process.env.EVOLUTION_INSTANCE_NAME ?? "padre-romeu";
  }

  private isConfigured(): boolean {
    return Boolean(this.baseUrl && this.apiKey && this.instanceName);
  }

  async sendTextMessage({
    number,
    text,
    delay = 1200,
  }: SendTextMessageParams): Promise<SendEvolutionMessageResult> {
    if (!this.isConfigured()) {
      console.warn(
        "[EvolutionApi] Variáveis EVOLUTION_API_URL ou EVOLUTION_API_KEY não configuradas. Simulação de envio registrada."
      );
      return {
        success: false,
        error: "Evolution API não configurada no ambiente (.env).",
      };
    }

    const cleanNumber = formatToWhatsAppNumber(number);
    if (!cleanNumber || cleanNumber.length < 10) {
      return {
        success: false,
        error: `Número de telefone inválido para WhatsApp: "${number}"`,
      };
    }

    try {
      const endpoint = `${this.baseUrl}/message/sendText/${this.instanceName}`;
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          apikey: this.apiKey,
        },
        body: JSON.stringify({
          number: cleanNumber,
          text,
          delay,
          linkPreview: false,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const errorDetail = data?.response?.message || data?.message || response.statusText;
        return {
          success: false,
          error: `Erro Evolution API (${response.status}): ${JSON.stringify(errorDetail)}`,
        };
      }

      const messageId = data?.key?.id || data?.messageId || "ok";
      return {
        success: true,
        messageId,
      };
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      return {
        success: false,
        error: `Falha na requisição para Evolution API: ${message}`,
      };
    }
  }

  async checkInstanceStatus(): Promise<{ state: string; connected: boolean }> {
    if (!this.isConfigured()) {
      return { state: "DISCONNECTED", connected: false };
    }

    try {
      const endpoint = `${this.baseUrl}/instance/connectionState/${this.instanceName}`;
      const res = await fetch(endpoint, {
        method: "GET",
        headers: { apikey: this.apiKey },
      });

      if (!res.ok) {
        return { state: "ERROR", connected: false };
      }

      const data = await res.json().catch(() => ({}));
      const state = data?.instance?.state ?? data?.state ?? "unknown";
      return {
        state,
        connected: state.toLowerCase() === "open",
      };
    } catch {
      return { state: "UNREACHABLE", connected: false };
    }
  }
}

export const evolutionApiClient = new EvolutionApiClient();
