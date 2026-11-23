import { container } from "@/lib/container";
import { withActor, parseId, parseQuery } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { enrollmentsQuerySchema } from "@/lib/http/schemas/pastoral";

type Context = { params: Promise<{ id: string }> };

/** GET ?status=ATIVO|EM_ESPERA|ENCERRADO — inscrições do ciclo atual */
export async function GET(request: Request, { params }: Context) {
    return withActor(async () => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const query = parseQuery(new URL(request.url), enrollmentsQuerySchema);
        if (!query.ok) return query.response;

        return respond(await container.enrollmentService.listByPastoral(id.data, query.data.status));
    });
}