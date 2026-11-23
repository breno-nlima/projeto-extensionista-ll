import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { createActivitySchema } from "@/lib/http/schemas/pastoral";

export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, createActivitySchema);
        if (!body.ok) return body.response;
        return respond(await container.activityService.create(actor, body.data), 201);
    });
}