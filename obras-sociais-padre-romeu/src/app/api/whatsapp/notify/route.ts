import { z } from "zod";
import { whatsAppNotificationService } from "@/services/whatsapp-notification.service";
import { evolutionApiClient } from "@/services/evolution-api.client";
import { whatsAppNotificationLogRepository } from "@/repositories/mongoose/whatsapp-notification-log.repository";

// Schema de validação Zod para os diferentes tipos de requisições de alerta
const donationSchema = z.object({
  action: z.literal("donation"),
  recipientId: z.number().int().positive(),
  donationType: z.enum(["CESTA_BASICA", "PAO_E_SOPA", "ROUPAS_E_ENXOVAL", "OUTROS"]),
  pickupDate: z.string().min(3),
  location: z.string().optional(),
  instructions: z.string().optional(),
  agentUserId: z.number().int().positive().optional(),
});

const appointmentSchema = z.object({
  action: z.literal("appointment"),
  recipientId: z.number().int().positive(),
  specialty: z.string().min(2),
  dateTime: z.string().min(3),
  doctorName: z.string().optional(),
  location: z.string().optional(),
  agentUserId: z.number().int().positive().optional(),
});

const customSchema = z.object({
  action: z.literal("custom"),
  recipientId: z.number().int().positive(),
  message: z.string().min(2).max(1000),
  type: z
    .enum([
      "DOACAO_CESTA_BASICA",
      "DOACAO_PAO_SOPA",
      "DOACAO_ROUPAS_ITENS",
      "AGENDAMENTO_AMBULATORIO",
      "CURSO_CAPACITACAO",
      "COMUNICADO_GERAL",
    ])
    .optional(),
  agentUserId: z.number().int().positive().optional(),
});

const broadcastSchema = z.object({
  action: z.literal("broadcast"),
  message: z.string().min(5).max(1000),
  type: z.enum([
    "DOACAO_CESTA_BASICA",
    "DOACAO_PAO_SOPA",
    "DOACAO_ROUPAS_ITENS",
    "AGENDAMENTO_AMBULATORIO",
    "CURSO_CAPACITACAO",
    "COMUNICADO_GERAL",
  ]),
  filterVulnerabilityRisk: z.enum(["BAIXO", "MEDIO", "ALTO"]).optional(),
  agentUserId: z.number().int().positive().optional(),
});

const requestSchema = z.discriminatedUnion("action", [
  donationSchema,
  appointmentSchema,
  customSchema,
  broadcastSchema,
]);

/**
 * GET /api/whatsapp/notify
 * Retorna o status de conexão da Evolution API e os últimos logs de notificações
 */
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const recipientId = searchParams.get("recipientId");

    const status = await evolutionApiClient.checkInstanceStatus();

    let logs = [];
    if (recipientId) {
      logs = await whatsAppNotificationLogRepository.findByRecipientId(Number(recipientId));
    } else {
      logs = await whatsAppNotificationLogRepository.findRecentLogs(20);
    }

    return Response.json({
      service: "Evolution API WhatsApp Service - Obras Sociais Padre Romeu",
      evolutionStatus: status,
      recentLogs: logs,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro interno";
    return Response.json({ error: message }, { status: 500 });
  }
}

/**
 * POST /api/whatsapp/notify
 * Envia notificações de doações, consultas do ambulatório ou comunicados para beneficiários
 */
export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = requestSchema.safeParse(body);

    if (!parsed.success) {
      return Response.json(
        {
          error: "Dados de requisição inválidos",
          details: parsed.error.format(),
        },
        { status: 400 }
      );
    }

    const data = parsed.data;

    switch (data.action) {
      case "donation": {
        const result = await whatsAppNotificationService.notifyDonationReady({
          recipientId: data.recipientId,
          donationType: data.donationType,
          pickupDate: data.pickupDate,
          location: data.location,
          instructions: data.instructions,
          agentUserId: data.agentUserId,
        });
        return Response.json(result, { status: result.success ? 200 : 422 });
      }

      case "appointment": {
        const result = await whatsAppNotificationService.notifyAppointmentReminder({
          recipientId: data.recipientId,
          specialty: data.specialty,
          dateTime: data.dateTime,
          doctorName: data.doctorName,
          location: data.location,
          agentUserId: data.agentUserId,
        });
        return Response.json(result, { status: result.success ? 200 : 422 });
      }

      case "custom": {
        const result = await whatsAppNotificationService.sendCustomNotification({
          recipientId: data.recipientId,
          message: data.message,
          type: data.type,
          agentUserId: data.agentUserId,
        });
        return Response.json(result, { status: result.success ? 200 : 422 });
      }

      case "broadcast": {
        const result = await whatsAppNotificationService.broadcastNotification({
          message: data.message,
          type: data.type,
          filterVulnerabilityRisk: data.filterVulnerabilityRisk,
          agentUserId: data.agentUserId,
        });
        return Response.json(result, { status: 200 });
      }

      default:
        return Response.json({ error: "Ação não suportada" }, { status: 400 });
    }
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "Erro ao processar envio";
    console.error("[POST /api/whatsapp/notify] Erro:", error);
    return Response.json({ error: message }, { status: 500 });
  }
}
