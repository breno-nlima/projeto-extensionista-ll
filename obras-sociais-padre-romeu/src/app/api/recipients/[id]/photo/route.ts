import { container } from "@/lib/container";
import { withActor, parseId, readBodyLimited } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

type Context = { params: Promise<{ id: string }> };

const MAX_PHOTO_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/** POST /api/recipients/:id/photo — corpo = bytes da imagem (JPEG, PNG ou WebP) */
export async function POST(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const body = await readBodyLimited(request, MAX_PHOTO_UPLOAD_BYTES);
        if (!body.ok) return body.response;

        return respond(await container.recipientPhotoService.upload(actor, id.data, body.data));
    });
}

/** GET /api/recipients/:id/photo — link temporário (5 min) para exibir a foto */
export async function GET(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.recipientPhotoService.getUrl(actor, id.data));
    });
}

/** DELETE /api/recipients/:id/photo — só coordenador */
export async function DELETE(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.recipientPhotoService.remove(actor, id.data));
    });
}