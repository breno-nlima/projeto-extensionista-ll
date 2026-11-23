import { container } from "@/lib/container";
import { withActor } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";

/** GET — beneficiários com revisão vencida (12 meses), os mais atrasados primeiro */
export async function GET() {
    return withActor(async () => respond(await container.eligibilityReviewService.listOverdue()));
}