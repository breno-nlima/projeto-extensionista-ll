import { container } from "@/lib/container";
import { withActor, parseBody, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { regularizeSchema } from "@/lib/http/schemas/beneficiary-flows";

type Context = { params: Promise<{ id: string }> };

/** POST /api/attendances/:id/regularize — vincula um beneficiário a um atendimento PENDENTE (RN16) */
export async function POST(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const body = await parseBody(request, regularizeSchema);
        if (!body.ok) return body.response;

        return respond(await container.treatmentService.regularize(actor, id.data, body.data.recipientId));
    });
}