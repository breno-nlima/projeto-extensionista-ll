import { z } from "zod";
import { container } from "@/lib/container";
import { handle, errorResponse, respond } from "@/lib/http/respond";
import { parseBody } from "@/lib/http/controller";
import { allowRequest, clientIp } from "@/lib/http/rate-limit";

const bodySchema = z.object({
    token: z.string().min(1).max(500),
    password: z.string().min(1).max(200),
});

export async function POST(request: Request) {
    return handle(async () => {
        const body = await parseBody(request, bodySchema);
        if (!body.ok) return body.response;

        if (!allowRequest(`setpw:${clientIp(request)}`, 10, 15 * 60 * 1000)) {
            return errorResponse("FORBIDDEN", "Muitas tentativas. Aguarde alguns minutos.");
        }
        return respond(await container.authService.setPasswordWithToken(body.data.token, body.data.password));
    });
}