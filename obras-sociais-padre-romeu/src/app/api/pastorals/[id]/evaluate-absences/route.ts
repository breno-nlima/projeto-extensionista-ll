import { container } from "@/lib/container";
import { withActor, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

type Context = { params: Promise<{ id: string }> };

/** POST — aplica o corte por faltas (RN05) e promove a fila. Só coordenador; pode rodar quantas vezes quiser. */
export async function POST(_request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.enrollmentService.evaluateAbsences(actor, id.data));
    });
}