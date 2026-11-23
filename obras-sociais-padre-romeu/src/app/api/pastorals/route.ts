import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { createPastoralSchema } from "@/lib/http/schemas/pastoral";

export async function GET() {
    return withActor(async () => respond(await container.pastoralService.list()));
}

export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, createPastoralSchema);
        if (!body.ok) return body.response;
        return respond(await container.pastoralService.create(actor, body.data), 201);
    });
}