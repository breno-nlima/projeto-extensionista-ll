import { container } from "@/lib/container";
import { withActor, parseBody, parseId, parseQuery } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { joinPastoralSchema, membersQuerySchema } from "@/lib/http/schemas/pastoral";

type Context = { params: Promise<{ id: string }> };

/** GET ?activeOnly=false inclui quem já saiu. Só coordenador. */
export async function GET(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const query = parseQuery(new URL(request.url), membersQuerySchema);
        if (!query.ok) return query.response;

        return respond(await container.pastoralService.listMembers(actor, id.data, query.data.activeOnly));
    });
}

/** POST — inclui (ou reativa) um agente na pastoral. Só coordenador. */
export async function POST(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const body = await parseBody(request, joinPastoralSchema);
        if (!body.ok) return body.response;

        return respond(await container.performanceService.join(actor, { ...body.data, pastoralId: id.data }), 201);
    });
}