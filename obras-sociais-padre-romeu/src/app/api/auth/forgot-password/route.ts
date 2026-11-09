import { z } from "zod";
import { container } from "@/lib/container";
import { handle, errorResponse, respond } from "@/lib/http/respond";
import { parseBody } from "@/lib/http/controller";
import { allowRequest, clientIp } from "@/lib/http/rate-limit";

const bodySchema = z.object({ email: z.string().min(1).max(254) });

export async function POST(request: Request) {
    return handle(async () => {
        const body = await parseBody(request, bodySchema);
        if (!body.ok) return body.response;

        if (!allowRequest(`forgot:${clientIp(request)}`, 5, 15 * 60 * 1000)) {
            return errorResponse("FORBIDDEN", "Muitas solicitações. Aguarde alguns minutos.");
        }
        return respond(await container.authService.requestPasswordReset(body.data.email));
    });
}