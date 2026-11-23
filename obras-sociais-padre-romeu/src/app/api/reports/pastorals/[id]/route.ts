import { container } from "@/lib/container";
import { withActor, parseId, parseQuery } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { monthlyReportQuerySchema } from "@/lib/http/schemas/review-reports";

type Context = { params: Promise<{ id: string }> };

/** GET ?year=2026&month=10 — pessoas atendidas numa pastoral, num mês (RN09) */
export async function GET(request: Request, { params }: Context) {
    return withActor(async () => {
        const id = parseId((await params).id);
        if (!id.ok) return id.response;

        const query = parseQuery(new URL(request.url), monthlyReportQuerySchema);
        if (!query.ok) return query.response;

        return respond(
            await container.reportService.getPastoralMonthlyReport(id.data, query.data.year, query.data.month)
        );
    });
}