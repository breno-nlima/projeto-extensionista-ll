import { after } from "next/server";
import { z } from "zod";
import { NOTIFICATION_TYPES } from "@/lib/whatsapp-types";
import { container } from "@/lib/container";
import { withActor, parseBody, parseQuery } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

// Mongoose não funciona no Edge runtime, e o GET depende de dados em tempo real.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
// Em hospedagem serverless o envio em segundo plano usa esse tempo; em servidor próprio não tem efeito.
export const maxDuration = 300;

const notificationTypeSchema = z.enum(NOTIFICATION_TYPES);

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

/** GET /api/whatsapp/notify — status da conexão; histórico só para coordenador */
export async function GET(req: Request) {
    return withActor(async (actor) => {
        const query = parseQuery(new URL(req.url), querySchema);
        if (!query.ok) return query.response;

        return respond(await container.whatsappMessageService.getOverview(actor, query.data.recipientId));
    });
}

/** POST /api/whatsapp/notify — doação, consulta, mensagem livre ou comunicado em massa */
export async function POST(req: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(req, requestSchema);
        if (!body.ok) return body.response;

        const data = body.data;
        const service = container.whatsappMessageService;

        switch (data.action) {
            case "donation":
                return respond(await service.notifyDonationReady(actor, data));

            case "appointment":
                return respond(await service.notifyAppointment(actor, data));

            case "custom":
                return respond(await service.sendCustom(actor, data));

            case "broadcast": {
                const plan = await service.prepareBroadcast(actor, data);
                if (!plan.ok) return respond(plan);

                // Responde já (202) e envia depois, para a requisição não estourar o tempo.
                const planData = plan.data;
                after(async () => {
                    try {
                        const summary = await service.executeBroadcast(actor, planData);
                        console.info("[whatsapp/notify] Comunicado concluído", summary);
                    } catch (error) {
                        console.error("[whatsapp/notify] Falha no comunicado em massa", error);
                    }
                });

                return Response.json(
                    {
                        data: {
                            accepted: true,
                            targeted: planData.targets.length,
                            skippedNoConsent: planData.skippedNoConsent,
                            skippedInvalidPhone: planData.skippedInvalidPhone,
                        },
                    },
                    { status: 202 }
                );
            }
        }
    });
}