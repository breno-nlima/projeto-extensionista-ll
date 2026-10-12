import { RecipientRepository } from "@/repositories/prisma/recipient.repository";
import { evolutionApiClient, EvolutionApiClient } from "./evolution-api.client";
import { whatsAppNotificationLogRepository } from "@/repositories/mongoose/whatsapp-notification-log.repository";
import type { WhatsAppNotificationType } from "@/models/WhatsAppNotificationLog";
import { registrarLog } from "@/lib/log";

export interface SendCustomNotificationParams {
  recipientId: number;
  message: string;
  type?: WhatsAppNotificationType;
  agentUserId?: number; // Id do agente que disparou (para auditoria)
}

export interface SendDonationAlertParams {
  recipientId: number;
  donationType: "CESTA_BASICA" | "PAO_E_SOPA" | "ROUPAS_E_ENXOVAL" | "OUTROS";
  pickupDate: string; // Ex: "Sábado, 18/10 às 09:00"
  location?: string;
  instructions?: string;
  agentUserId?: number;
}

export interface SendAppointmentReminderParams {
  recipientId: number;
  specialty: string; // Ex: "Pediatria", "Dentista", "Psicólogo"
  dateTime: string; // Ex: "Segunda-feira, 20/10 às 14:30"
  doctorName?: string;
  location?: string;
  agentUserId?: number;
}

export interface BroadcastNotificationParams {
  message: string;
  type: WhatsAppNotificationType;
  filterVulnerabilityRisk?: "BAIXO" | "MEDIO" | "ALTO";
  agentUserId?: number;
}

export class WhatsAppNotificationService {
  private recipientRepo: RecipientRepository;
  private evolutionClient: EvolutionApiClient;

  constructor() {
    this.recipientRepo = new RecipientRepository();
    this.evolutionClient = evolutionApiClient;
  }

  /**
   * Alerta de liberação/retirada de Doação (Cesta Básica, Pão & Sopa, etc.)
   */
  async notifyDonationReady(params: SendDonationAlertParams) {
    const recipient = await this.recipientRepo.findById(params.recipientId);
    if (!recipient) {
      throw new Error(`Beneficiário ID ${params.recipientId} não encontrado.`);
    }

    const phone = recipient.user.phone;
    if (!phone) {
      return {
        success: false,
        recipientId: recipient.userId,
        error: "Beneficiário não possui telefone cadastrado.",
      };
    }

    const firstName = recipient.user.name.split(" ")[0];
    const defaultLocation =
      params.donationType === "PAO_E_SOPA"
        ? "Sede das Obras Sociais (Rua Conde de Irajá, 1052 - Torre)"
        : "Sede das Obras Sociais (Rua Conde de Irajá, 1052 - Torre)";

    const donationTitles: Record<string, string> = {
      CESTA_BASICA: "Cesta Básica Familiar",
      PAO_E_SOPA: "Distribuição da Pastoral do Pão & Sopa",
      ROUPAS_E_ENXOVAL: "Doação de Roupas / Enxoval",
      OUTROS: "Doação das Obras Sociais",
    };

    const typeLabel = donationTitles[params.donationType] ?? "Doação";

    const text = `*Obras Sociais Padre Romeu* 🕊️
Olá, *${firstName}*!

Temos uma doação disponível para a sua família:
📦 *Benefício:* ${typeLabel}
📅 *Data / Horário de Retirada:* ${params.pickupDate}
📍 *Local:* ${params.location || defaultLocation}
${params.instructions ? `ℹ️ *Instruções:* ${params.instructions}\n` : ""}
Lembre-se de comparecer com seu documento de identificação (RG ou CPF).

_Que Deus e Monsenhor Romeu abençoem sua família!_`;

    const mappedType: WhatsAppNotificationType =
      params.donationType === "CESTA_BASICA"
        ? "DOACAO_CESTA_BASICA"
        : params.donationType === "PAO_E_SOPA"
        ? "DOACAO_PAO_SOPA"
        : "DOACAO_ROUPAS_ITENS";

    return this.dispatchAndLog({
      recipientId: recipient.userId,
      recipientName: recipient.user.name,
      phoneNumber: phone,
      type: mappedType,
      text,
      agentUserId: params.agentUserId,
    });
  }

  /**
   * Alerta de Agendamento no Ambulatório Santa Luzia
   */
  async notifyAppointmentReminder(params: SendAppointmentReminderParams) {
    const recipient = await this.recipientRepo.findById(params.recipientId);
    if (!recipient) {
      throw new Error(`Beneficiário ID ${params.recipientId} não encontrado.`);
    }

    const phone = recipient.user.phone;
    if (!phone) {
      return {
        success: false,
        recipientId: recipient.userId,
        error: "Beneficiário não possui telefone cadastrado.",
      };
    }

    const firstName = recipient.user.name.split(" ")[0];
    const defaultLocation = "Ambulatório Santa Luzia (Rua José de Holanda, 1025 - Torre)";

    const text = `*Obras Sociais Padre Romeu* 🩺
Olá, *${firstName}*!

Confirmamos seu agendamento de saúde:
🏥 *Especialidade:* ${params.specialty}
📅 *Data e Horário:* ${params.dateTime}
${params.doctorName ? `👨‍⚕️ *Profissional:* ${params.doctorName}\n` : ""}📍 *Local:* ${params.location || defaultLocation}

Por favor, chegue com 15 minutos de antecedência levando seu documento e cartão do SUS.

_Cuidar da sua saúde é nossa missão!_`;

    return this.dispatchAndLog({
      recipientId: recipient.userId,
      recipientName: recipient.user.name,
      phoneNumber: phone,
      type: "AGENDAMENTO_AMBULATORIO",
      text,
      agentUserId: params.agentUserId,
    });
  }

  /**
   * Envio de mensagem personalizada para um beneficiário
   */
  async sendCustomNotification(params: SendCustomNotificationParams) {
    const recipient = await this.recipientRepo.findById(params.recipientId);
    if (!recipient) {
      throw new Error(`Beneficiário ID ${params.recipientId} não encontrado.`);
    }

    const phone = recipient.user.phone;
    if (!phone) {
      return {
        success: false,
        recipientId: recipient.userId,
        error: "Beneficiário não possui telefone cadastrado.",
      };
    }

    const firstName = recipient.user.name.split(" ")[0];
    const text = `*Obras Sociais Padre Romeu* 🕊️
Olá, *${firstName}*!

${params.message}

_Fraternalmente, equipe das Obras Sociais Padre Romeu._`;

    return this.dispatchAndLog({
      recipientId: recipient.userId,
      recipientName: recipient.user.name,
      phoneNumber: phone,
      type: params.type || "COMUNICADO_GERAL",
      text,
      agentUserId: params.agentUserId,
    });
  }

  /**
   * Disparo em massa de comunicado para beneficiários (ex: todas as famílias com risco ALTO)
   */
  async broadcastNotification(params: BroadcastNotificationParams) {
    const allRecipients = await this.recipientRepo.findAll();

    const targets = allRecipients.filter((r) => {
      if (!r.user.phone) return false;
      if (params.filterVulnerabilityRisk && r.vulnerabilityRisk !== params.filterVulnerabilityRisk) {
        return false;
      }
      return true;
    });

    const results = [];
    for (const target of targets) {
      const firstName = target.user.name.split(" ")[0];
      const text = `*Obras Sociais Padre Romeu* 🕊️
Olá, *${firstName}*!

${params.message}

_Fraternalmente, Obras Sociais Padre Romeu._`;

      const res = await this.dispatchAndLog({
        recipientId: target.userId,
        recipientName: target.user.name,
        phoneNumber: target.user.phone!,
        type: params.type,
        text,
        agentUserId: params.agentUserId,
      });

      results.push(res);
      // Pequeno intervalo entre envios para evitar flood
      await new Promise((resolve) => setTimeout(resolve, 350));
    }

    return {
      totalTargeted: targets.length,
      successCount: results.filter((r) => r.success).length,
      failureCount: results.filter((r) => !r.success).length,
      details: results,
    };
  }

  private async dispatchAndLog(opts: {
    recipientId: number;
    recipientName: string;
    phoneNumber: string;
    type: WhatsAppNotificationType;
    text: string;
    agentUserId?: number;
  }) {
    const result = await this.evolutionClient.sendTextMessage({
      number: opts.phoneNumber,
      text: opts.text,
    });

    const isSuccess = result.success;

    // Registra log detalhado no MongoDB
    await whatsAppNotificationLogRepository.createLog({
      recipientId: opts.recipientId,
      recipientName: opts.recipientName,
      phoneNumber: opts.phoneNumber,
      type: opts.type,
      messageContent: opts.text,
      status: isSuccess ? "SENT" : "FAILED",
      evolutionMessageId: result.messageId,
      errorMessage: result.error,
      sentAt: isSuccess ? new Date() : undefined,
    });

    // Registra auditoria da ação se for acionada por um agente
    if (opts.agentUserId) {
      try {
        await registrarLog({
          usuarioId: opts.agentUserId,
          acao: `WHATSAPP_NOTIFY_${opts.type}`,
          entidadeAfetada: "recipient",
          entidadeIdAfetado: opts.recipientId,
        });
      } catch (logErr) {
        console.warn("[WhatsAppNotificationService] Falha ao registrar log geral:", logErr);
      }
    }

    return {
      recipientId: opts.recipientId,
      recipientName: opts.recipientName,
      phoneNumber: opts.phoneNumber,
      success: isSuccess,
      messageId: result.messageId,
      error: result.error,
    };
  }
}

export const whatsAppNotificationService = new WhatsAppNotificationService();
