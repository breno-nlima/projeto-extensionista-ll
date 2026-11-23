import { container } from "@/lib/container";
import { withActor, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

type Context = { params: Promise<{ id: string }> };

/** POST — confirma a data (libera os avisos de WhatsApp). Coordenador ou responsável pela atividade. */
export async function POST(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.activityService.confirmDate(actor, id.data));
    });
}