import { container } from "@/lib/container";
import { withActor, parseId } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
    return withActor(async () => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;
        return respond(await container.enrollmentService.listByRecipient(id.data));
    });
}