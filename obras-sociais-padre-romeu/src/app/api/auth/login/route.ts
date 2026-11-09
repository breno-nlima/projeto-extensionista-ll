import { z } from "zod";
import { container } from "@/lib/container";
import { handle, errorResponse, respond } from "@/lib/http/respond";
import { parseBody } from "@/lib/http/controller";
import { allowRequest, clientIp } from "@/lib/http/rate-limit";
import { setSessionCookie } from "@/lib/session";

const bodySchema = z.object({
    email: z.string().min(1).max(254),
    password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
    return handle(async () => {
        const body = await parseBody(request, bodySchema);
        if (!body.ok) return body.response;

        // 10 tentativas por 15 min, por IP + e-mail
        const key = `login:${clientIp(request)}:${body.data.email.trim().toLowerCase()}`;
        if (!allowRequest(key, 10, 15 * 60 * 1000)) {
            return errorResponse("FORBIDDEN", "Muitas tentativas. Aguarde alguns minutos e tente novamente.");
        }

        const result = await container.authService.login(body.data.email, body.data.password);
        if (!result.ok) return respond(result);

        await setSessionCookie(result.data.userId);
        return respond(result);
    });
}