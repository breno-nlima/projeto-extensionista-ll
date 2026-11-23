import { container } from "@/lib/container";
import { withActor, parseQuery } from "@/lib/http/controller";
import { respond } from "@/lib/http/respond";
import { riskReportQuerySchema } from "@/lib/http/schemas/review-reports";

/** GET ?year=2026[&month=10][&pastoralId=3] — por nível de risco (RN11). Só coordenação e equipe médica. */
export async function GET(request: Request) {
    return withActor(async (actor) => {
        const query = parseQuery(new URL(request.url), riskReportQuerySchema);
        if (!query.ok) return query.response;
        return respond(await container.reportService.getRiskReport(actor, query.data));
    });
}