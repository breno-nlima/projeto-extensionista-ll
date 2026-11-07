import type { IServiceRepository, Service } from "@/repositories/interfaces/service.repository.interface";
import type { IPastoralRepository } from "@/repositories/interfaces/pastoral.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import { canViewRiskReport } from "@/business-rules/acess-control.rules";
import {
    summarizeServices,
    countByRisk,
    monthRange,
    yearRange,
    monthOfDate,
    validateReportMonth,
    type ReportCounts,
    type RiskCounts,
} from "@/business-rules/report.rules";
import { ok, fail, type Result, type Actor } from "@/services/result";

export type PastoralMonthReport = ReportCounts & {
    pastoralId: number;
    pastoralName: string;
    year: number;
    month: number;
};

export type OverallMonthReport = ReportCounts & {
    year: number;
    month: number;
    byPastoral: { pastoralId: number; pastoralName: string; counts: ReportCounts }[];
};

// RN10 — o total do ano conta cada pessoa UMA vez, então não é a soma dos meses.
export type AnnualReport = ReportCounts & {
    year: number;
    byPastoral: { pastoralId: number; pastoralName: string; counts: ReportCounts }[];
    byMonth: { month: number; counts: ReportCounts }[];
};

export type RiskReport = {
    year: number;
    month: number | null; // null = ano inteiro
    overall: { uniqueRecipients: number; byRisk: RiskCounts };
    byPastoral: { pastoralId: number; pastoralName: string; uniqueRecipients: number; byRisk: RiskCounts }[];
};

type PastoralServices = { pastoralId: number; pastoralName: string; records: Service[] };

const recipientIdsOf = (records: Service[]): number[] =>
    records.map((r) => r.recipientId).filter((id): id is number => id !== null);

export class ReportService {
    constructor(
        private readonly serviceRepo: IServiceRepository,
        private readonly pastoralRepo: IPastoralRepository,
        private readonly recipientRepo: IRecipientRepository
    ) {}

    private fetchByPastoral(
        pastorals: { id: number; name: string }[],
        start: Date,
        end: Date
    ): Promise<PastoralServices[]> {
        return Promise.all(
            pastorals.map(async (p) => ({
                pastoralId: p.id,
                pastoralName: p.name,
                records: await this.serviceRepo.findByPastoralAndPeriod(p.id, start, end),
            }))
        );
    }

    // RN09 — pessoas atendidas numa pastoral, num mês.
    async getPastoralMonthlyReport(
        pastoralId: number,
        year: number,
        month: number
    ): Promise<Result<PastoralMonthReport>> {
        const monthCheck = validateReportMonth(year, month);
        if (!monthCheck.valid) return fail("VALIDATION", monthCheck.reason);

        const pastoral = await this.pastoralRepo.findById(pastoralId);
        if (!pastoral) return fail("NOT_FOUND", "Pastoral não encontrada.");

        const { start, end } = monthRange(year, month);
        const records = await this.serviceRepo.findByPastoralAndPeriod(pastoralId, start, end);

        return ok({ pastoralId, pastoralName: pastoral.name, year, month, ...summarizeServices(records) });
    }

    // RN08 — pessoas atendidas no geral (todas as pastorais), num mês.
    // Quem é atendido em duas pastorais conta UMA vez no total geral.
    async getOverallMonthlyReport(year: number, month: number): Promise<Result<OverallMonthReport>> {
        const monthCheck = validateReportMonth(year, month);
        if (!monthCheck.valid) return fail("VALIDATION", monthCheck.reason);

        const { start, end } = monthRange(year, month);
        const perPastoral = await this.fetchByPastoral(await this.pastoralRepo.findAll(), start, end);

        return ok({
            year,
            month,
            ...summarizeServices(perPastoral.flatMap((p) => p.records)),
            byPastoral: perPastoral.map((p) => ({
                pastoralId: p.pastoralId,
                pastoralName: p.pastoralName,
                counts: summarizeServices(p.records),
            })),
        });
    }

    // RN10 — recorte anual para doadores e prestação de contas. Só números, sem dado individual.
    async getAnnualReport(year: number): Promise<Result<AnnualReport>> {
        const yearCheck = validateReportMonth(year, 1);
        if (!yearCheck.valid) return fail("VALIDATION", yearCheck.reason);

        const { start, end } = yearRange(year);
        const perPastoral = await this.fetchByPastoral(await this.pastoralRepo.findAll(), start, end);
        const all = perPastoral.flatMap((p) => p.records);

        return ok({
            year,
            ...summarizeServices(all),
            byPastoral: perPastoral.map((p) => ({
                pastoralId: p.pastoralId,
                pastoralName: p.pastoralName,
                counts: summarizeServices(p.records),
            })),
            byMonth: Array.from({ length: 12 }, (_, index) => ({
                month: index + 1,
                counts: summarizeServices(all.filter((r) => monthOfDate(r.serviceDate) === index + 1)),
            })),
        });
    }

    // RN11 — pessoas atendidas por nível de risco. Dado restrito (RN02).
    // Sem "month" o relatório cobre o ano inteiro; sem "pastoralId", todas as pastorais.
    async getRiskReport(
        actor: Actor,
        query: { year: number; month?: number; pastoralId?: number }
    ): Promise<Result<RiskReport>> {
        if (!canViewRiskReport(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenação e equipe médica podem ver o relatório de risco.");
        }
        const monthCheck = validateReportMonth(query.year, query.month ?? 1);
        if (!monthCheck.valid) return fail("VALIDATION", monthCheck.reason);

        let pastorals = await this.pastoralRepo.findAll();
        if (query.pastoralId !== undefined) {
            pastorals = pastorals.filter((p) => p.id === query.pastoralId);
            if (pastorals.length === 0) return fail("NOT_FOUND", "Pastoral não encontrada.");
        }

        const { start, end } =
            query.month === undefined ? yearRange(query.year) : monthRange(query.year, query.month);
        const perPastoral = await this.fetchByPastoral(pastorals, start, end);

        const allIds = [...new Set(perPastoral.flatMap((p) => recipientIdsOf(p.records)))];
        const risks = await this.recipientRepo.findRisksByIds(allIds);
        const riskById = new Map(risks.map((r) => [r.userId, r.vulnerabilityRisk]));

        return ok({
            year: query.year,
            month: query.month ?? null,
            overall: { uniqueRecipients: allIds.length, byRisk: countByRisk(allIds, riskById) },
            byPastoral: perPastoral.map((p) => {
                const ids = recipientIdsOf(p.records);
                return {
                    pastoralId: p.pastoralId,
                    pastoralName: p.pastoralName,
                    uniqueRecipients: new Set(ids).size,
                    byRisk: countByRisk(ids, riskById),
                };
            }),
        });
    }
}