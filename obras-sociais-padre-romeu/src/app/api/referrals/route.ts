import { container } from "@/lib/container";
import { withActor, parseBody } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { referralSchema } from "@/lib/http/schemas/beneficiary-flows";

/** POST /api/referrals — encaminha um beneficiário entre pastorais (RN07) */
export async function POST(request: Request) {
    return withActor(async (actor) => {
        const body = await parseBody(request, referralSchema);
        if (!body.ok) return body.response;
        return respond(await container.referralService.create(actor, body.data), 201);
    });
}