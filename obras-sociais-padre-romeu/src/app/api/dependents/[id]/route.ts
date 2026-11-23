import { container } from "@/lib/container";
import { withActor, parseBody, parseId, emptyUpdate } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { updateDependentSchema } from "@/lib/http/schemas/people";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
    return withActor(async () => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.dependentService.getById(id.data));
    });
}

export async function PATCH(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const body = await parseBody(request, updateDependentSchema);
        if (!body.ok) return body.response;
        const empty = emptyUpdate(body.data);
        if (empty) return empty;

        return respond(await container.dependentService.update(actor, id.data, body.data));
    });
}

export async function DELETE(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.dependentService.delete(actor, id.data));
    });
}