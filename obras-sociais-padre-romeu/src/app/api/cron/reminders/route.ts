import { after } from "next/server";
import { createHash, timingSafeEqual } from "node:crypto";
import { container } from "@/lib/container";
import { errorResponse, handle } from "@/lib/http/respond";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

let running = false;

function isAuthorized(request: Request): boolean {
    const secret = process.env.CRON_SECRET;
    if (!secret || secret.length < 32) {
        console.error("CRON_SECRET ausente ou curto demais (mínimo 32 caracteres).");
        return false;
    }
    // Compara os hashes: tamanho fixo, sem revelar nada pelo tempo de resposta.
    const expected = createHash("sha256").update(`Bearer ${secret}`).digest();
    const received = createHash("sha256").update(request.headers.get("authorization") ?? "").digest();
    return timingSafeEqual(expected, received);
}

/** POST /api/cron/reminders — header: Authorization: Bearer <CRON_SECRET> */
export async function POST(request: Request) {
    return handle(async () => {
        if (!isAuthorized(request)) return errorResponse("UNAUTHENTICATED", "Não autorizado.");
        if (running) return errorResponse("CONFLICT", "Já existe um envio em andamento.");

        running = true;
        after(async () => {
            try {
                const result = await container.notificationService.dispatchDueReminders();
                console.info("[cron/reminders] concluído", result);
            } catch (error) {
                console.error("[cron/reminders] falha", error);
            } finally {
                running = false;
            }
        });

        return Response.json({ data: { accepted: true } }, { status: 202 });
    });
}