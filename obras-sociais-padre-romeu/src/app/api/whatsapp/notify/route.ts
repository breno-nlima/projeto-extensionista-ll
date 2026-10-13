import { z } from "zod";
import { whatsAppNotificationService } from "@/services/whatsapp-notification.service";
import { evolutionApiClient } from "@/services/evolution-api.client";
import { whatsAppNotificationLogRepository } from "@/repositories/mongoose/whatsapp-notification-log.repository";
import { NOTIFICATION_TYPES } from "@/lib/whatsapp-types";
// TODO: ajuste este import para o mecanismo de autenticação do projeto
import { getSession } from "@/lib/auth";

// Mongoose não funciona no Edge runtime, e o GET depende de dados em tempo real
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notificationTypeSchema = z.enum(NOTIFICATION_TYPES);

// O agentUserId NÃO vem mais do body: é obtido da sessão autenticada
const donationSchema = z.object({
  action: z.literal("donation"),
  recipientId: z.number().int().positive(),
  donationType: z.enum(["CESTA_BASICA", "PAO_E_SOPA", "ROUPAS_E_ENXOVAL", "OUTROS"]),
  pickupDate: z.string().min(3).max(100),
  location: z.string().max(200).optional(),
  instructions: z.string().max(500).optional(),
});

const appointmentSchema = z.object({
  action: z.literal("appointment"),
  recipientId: z.number().int().positive(),
  specialty: z.string().min(2).max(100),
  dateTime: z.string().min(3).max(100),
  doctorName: z.string().max(100).optional(),
  location: z.string().max(200).optional(),
});

const customSchema = z.object({
  action: z.literal("custom"),
  recipientId: z.number().int().positive(),
  message: z.string().min(2).max(1000),
  type: notificationTypeSchema.optional(),
});

const broadcastSchema = z.object({
  action: z.literal("broadcast"),
  message: z.string().min(5).max(1000),
  type: notificationTypeSchema,
  filterVulnerabilityRisk: z.enum(["BAIXO", "MEDIO", "ALTO"]).optional(),
});

const requestSchema = z.discriminatedUnion("action", [
  donationSchema,
  appointmentSchema,
  customSchema,
  broadcastSchema,
]);

const querySchema = z.object({
  recipientId: z.coerce.number().int().positive().optional(),
});

/**
 * Retorna o id do agente autenticado, ou null se não houver sessão.
 * TODO: adapte para o formato da sessão do projeto.
 */
async function getAgentUserId(req: Request): Promise<number | null> {
  const session = await getSession(req);
  return session?.userId ?? null;
}

const unauthorized = () =>
  Response.json({ error: "Não autorizado" }, { status: 401 });

/**
 * GET /api/whatsapp/notify
 * Retorna o status de conexão da Evolution API e os últimos logs de notificações
 */
export async function GET(req: Request) {
  try {
    const agentUserId = await getAgentUserId(req);
    if (!agentUserId) return unauthorized();

    const { searchParams } = new URL(req.url);
    const query = querySchema.safeParse({
      recipientId: searchParams.get("recipientId") ?? undefined,
    });

    if (!query.success) {
      return Response.json({ error: "recipientId inválido" }, { status: 400 });
    }

    const { recipientId } = query.data;

    const status = await evolutionApiClient.checkInstanceStatus();
    const logs = recipientId
      ? await whatsAppNotificationLogRepository.findByRecipientId(recipientId)
      : await whatsAppNotificationLogRepository.findRecentLogs(20);

    return Response.json({
      service: "Evolution API WhatsApp Service - Obras Sociais Padre Romeu",
      evolutionStatus: status,
      recentLogs: logs,
    });
  } catch (error: unknown) {
    console.error("[GET /api/whatsapp/notify] Erro:", error);
    return Response.json({ error: "Erro interno" }, { status: 500 });
  }
}

/**
 * POST /api/whatsapp/notify
 * Envia notificações de doações, consultas do ambulatório ou comunicados para beneficiários
 */
export async function POST(req: Request) {
  try {
    const agentUserId = await getAgentUserId(req);
    if (!agentUserId) return unauthorized();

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
          agentUserId,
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
          agentUserId,
        });
        return Response.json(result, { status: result.success ? 200 : 422 });
      }

      case "custom": {
        const result = await whatsAppNotificationService.sendCustomNotification({
          recipientId: data.recipientId,
          message: data.message,
          type: data.type,
          agentUserId,
        });
        return Response.json(result, { status: result.success ? 200 : 422 });
      }

      case "broadcast": {
        const result = await whatsAppNotificationService.broadcastNotification({
          message: data.message,
          type: data.type,
          filterVulnerabilityRisk: data.filterVulnerabilityRisk,
          agentUserId,
        });
        return Response.json(result, { status: 200 });
      }

      default:
        return Response.json({ error: "Ação não suportada" }, { status: 400 });
    }
  } catch (error: unknown) {
    // Detalhes só no log do servidor: não vazar mensagem interna ao cliente
    console.error("[POST /api/whatsapp/notify] Erro:", error);
    return Response.json({ error: "Erro ao processar envio" }, { status: 500 });
  }
}