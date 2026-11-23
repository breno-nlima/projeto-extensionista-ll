import { container } from "@/lib/container";
import { withActor, parseBody, parseId, emptyUpdate } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { updateFamilySchema } from "@/lib/http/schemas/people";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.familyService.getById(actor, id.data));
    });
}

export async function PATCH(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const body = await parseBody(request, updateFamilySchema);
        if (!body.ok) return body.response;
        const empty = emptyUpdate(body.data);
        if (empty) return empty;

        return respond(await container.familyService.update(actor, id.data, body.data));
    });
}

export async function DELETE(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.familyService.delete(actor, id.data));
    });
}