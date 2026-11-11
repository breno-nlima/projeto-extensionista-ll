import { container } from "@/lib/container";
import { withActor, parseBody, parseId } from "@/lib/http/controller";
import { respond, validationError } from "@/lib/http/respond";
import { updateRecipientSchema } from "@/lib/http/schemas/recipient";

type Context = { params: Promise<{ id: string }> };

/** GET /api/recipients/:id */
export async function GET(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.recipientService.getById(actor, id.data));
    });
}

/** PATCH /api/recipients/:id */
export async function PATCH(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const body = await parseBody(request, updateRecipientSchema);
        if (!body.ok) return body.response;
        if (Object.keys(body.data).length === 0) {
            return validationError("Informe ao menos um campo para atualizar.");
        }

        return respond(await container.recipientService.update(actor, id.data, body.data));
    });
}

/** DELETE /api/recipients/:id — só coordenador; apaga também a foto */
export async function DELETE(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.recipientService.delete(actor, id.data));
    });
}