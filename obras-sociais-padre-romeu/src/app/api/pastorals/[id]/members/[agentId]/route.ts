import { container } from "@/lib/container";
import { withActor, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

type Context = { params: Promise<{ id: string; agentId: string }> };

/** DELETE — retira o agente da pastoral (encerra a atuação). Só coordenador. */
export async function DELETE(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const { id: rawPastoralId, agentId: rawAgentId } = await params;
        const pastoralId = parseId(rawPastoralId);
        if (!pastoralId.ok) return pastoralId.response;
        const agentId = parseId(rawAgentId);
        if (!agentId.ok) return agentId.response;

        return respond(await container.performanceService.leave(actor, agentId.data, pastoralId.data));
    });
}