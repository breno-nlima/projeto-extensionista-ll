import { container } from "@/lib/container";
import { withActor, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

type Context = { params: Promise<{ id: string }> };

// As observações só aparecem para coordenador e equipe médica (o service remove para AGENTE).
export async function GET(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.eligibilityReviewService.listByRecipient(actor, id.data));
    });
}