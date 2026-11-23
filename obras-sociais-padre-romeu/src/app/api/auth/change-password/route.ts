import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { errorResponse, respond } from "@/lib/http/respond";
import { allowRequest } from "@/lib/http/rate-limit";
import { changePasswordSchema } from "@/lib/http/schemas/auth";
import { clearSessionCookie } from "@/lib/session";

/**
 * POST /api/auth/change-password — { currentPassword, newPassword }
 * Em caso de sucesso a sessão é encerrada: o front deve levar a pessoa ao login.
 */
export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, changePasswordSchema);
        if (!body.ok) return body.response;

        // Limite por agente: uma sessão roubada não consegue ficar adivinhando a senha atual.
        if (!allowRequest(`change-password:${actor.userId}`, 5, 15 * 60 * 1000)) {
            return errorResponse("FORBIDDEN", "Muitas tentativas. Aguarde alguns minutos.");
        }

        const result = await container.authService.changePassword(
            actor,
            body.data.currentPassword,
            body.data.newPassword
        );
        if (!result.ok) return respond(result);

        await clearSessionCookie();
        return respond(result);
    });
}