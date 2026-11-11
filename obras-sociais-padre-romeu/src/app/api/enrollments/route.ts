import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { enrollSchema } from "@/lib/http/schemas/beneficiary-flows";

/** POST /api/enrollments — inscreve (ATIVO se houver vaga, senão entra na fila). RN05 */
export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, enrollSchema);
        if (!body.ok) return body.response;
        return respond(await container.enrollmentService.enroll(actor, body.data.recipientId, body.data.pastoralId), 201);
    });
}