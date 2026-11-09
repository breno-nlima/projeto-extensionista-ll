import { respond } from "@/lib/http/respond";
import { withActor } from "@/lib/http/controller";

export async function GET() {
    return withActor(async (actor) => respond({ ok: true, data: actor }));
}