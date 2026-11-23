import { container } from "@/lib/container";
import { withActor, parseQuery } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { annualReportQuerySchema } from "@/lib/http/schemas/review-reports";

/** GET ?year=2026 — recorte anual para doadores e prestação de contas (RN10). Só números. */
export async function GET(request: Request) {
    return withActor(async () => {
        const query = parseQuery(new URL(request.url), annualReportQuerySchema);
        if (!query.ok) return query.response;
        return respond(await container.reportService.getAnnualReport(query.data.year));
    });
}