import { container } from "@/lib/container";
import { withActor, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

type Context = { params: Promise<{ id: string }> };

/** GET — fila de encaminhamentos pendentes que esta pastoral deve receber */
export async function GET(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.referralService.listPendingForPastoral(actor, id.data));
    });
}