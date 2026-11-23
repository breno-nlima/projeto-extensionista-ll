import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { createFamilySchema } from "@/lib/http/schemas/people";

export async function GET() {
    return withActor(async (actor) => respond(await container.familyService.list(actor)));
}

export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, createFamilySchema);
        if (!body.ok) return body.response;
        return respond(await container.familyService.create(actor, body.data), 201);
    });
}