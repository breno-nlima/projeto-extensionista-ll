import { container } from "@/lib/container";
import { withActor, parseBody, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { absenceSchema } from "@/lib/http/schemas/beneficiary-flows";

type Context = { params: Promise<{ id: string }> };

/** POST /api/enrollments/:id/absences — justifica a falta de um mês: { "month": "2026-10", "reason": "..." } */
export async function POST(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const body = await parseBody(request, absenceSchema);
        if (!body.ok) return body.response;

        return respond(
            await container.enrollmentService.justifyAbsence(actor, id.data, body.data.month, body.data.reason),
            201
        );
    });
}
