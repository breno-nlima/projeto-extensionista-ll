import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { registerAttendanceSchema } from "@/lib/http/schemas/beneficiary-flows";

/** POST /api/attendances — registra o atendimento (RN06 + RN16). A resposta traz o alerta de atendimento cruzado. */
export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, registerAttendanceSchema);
        if (!body.ok) return body.response;
        return respond(await container.treatmentService.register(actor, body.data), 201);
    });
}