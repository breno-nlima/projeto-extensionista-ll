import { container } from "@/lib/container";
import { withActor, parseQuery } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { monthlyReportQuerySchema } from "@/lib/http/schemas/review-reports";

/** GET ?year=2026&month=10 — pessoas atendidas no geral (RN08) */
export async function GET(request: Request) {
    return withActor(async () => {
        const query = parseQuery(new URL(request.url), monthlyReportQuerySchema);
        if (!query.ok) return query.response;
        return respond(await container.reportService.getOverallMonthlyReport(query.data.year, query.data.month));
    });
}