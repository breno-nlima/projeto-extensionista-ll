import { container } from "@/lib/container";
import { withActor, parseBody, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { imageAuthorizationSchema } from "@/lib/http/schemas/beneficiary-flows";

type Context = { params: Promise<{ id: string }> };

/** GET — a foto é permitida? Há autorização válida? Até quando? */
export async function GET(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.recipientPhotoService.getImageStatus(actor, id.data));
    });
}

/** PUT — registra ou renova a autorização de uso de imagem (responsável legal) */
export async function PUT(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const body = await parseBody(request, imageAuthorizationSchema);
        if (!body.ok) return body.response;

        return respond(await container.recipientPhotoService.registerImageAuthorization(actor, id.data, body.data));
    });
}

/** DELETE — revoga a autorização e apaga a foto */
export async function DELETE(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.recipientPhotoService.revokeImageAuthorization(actor, id.data));
    });
}