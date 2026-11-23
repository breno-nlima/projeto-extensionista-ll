import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { registerReviewSchema } from "@/lib/http/schemas/review-reports";

export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, registerReviewSchema);
        if (!body.ok) return body.response;
        return respond(await container.eligibilityReviewService.register(actor, body.data), 201);
    });
}