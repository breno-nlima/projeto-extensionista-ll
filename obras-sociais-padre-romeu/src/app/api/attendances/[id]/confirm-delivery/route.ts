import { container } from "@/lib/container";
import { withActor, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

type Context = { params: Promise<{ id: string }> };

/** POST /api/attendances/:id/confirm-delivery — confirmação digital da entrega, uma única vez (RN17) */
export async function POST(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.treatmentService.confirmDelivery(actor, id.data));
    });
}