import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { createDependentSchema } from "@/lib/http/schemas/people";

export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, createDependentSchema);
        if (!body.ok) return body.response;
        return respond(await container.dependentService.create(actor, body.data), 201);
    });
}