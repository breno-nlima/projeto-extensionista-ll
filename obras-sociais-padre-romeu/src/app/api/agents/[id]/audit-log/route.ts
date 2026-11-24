import { z } from "zod";
import { container } from "@/lib/container";
import { withActor, parseId, parseQuery } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

type Context = { params: Promise<{ id: string }> };

const auditQuerySchema = z.object({
    limit: z.coerce.number().int().min(1).max(200).optional(),
    before: z.iso.datetime({ offset: true }).optional(),
});

export async function GET(request: Request, { params }: Context) {
    return withActor(async (actor) => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const query = parseQuery(new URL(request.url), auditQuerySchema);
        if (!query.ok) return query.response;

        return respond(
            await container.auditService.listByUser(actor, id.data, {
                limit: query.data.limit,
                before: query.data.before ? new Date(query.data.before) : undefined,
            })
        );
    });
}