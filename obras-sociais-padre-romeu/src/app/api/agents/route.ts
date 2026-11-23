import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { createAgentSchema } from "@/lib/http/schemas/people";

/** GET — o service devolve resumo ou completo conforme quem pede */
export async function GET() {
    return withActor(async (actor) => respond(await container.agentService.list(actor)));
}

/** POST — só coordenador. Cria o agente e envia o convite por e-mail. */
export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, createAgentSchema);
        if (!body.ok) return body.response;
        return respond(await container.agentService.create(actor, body.data), 201);
    });
}