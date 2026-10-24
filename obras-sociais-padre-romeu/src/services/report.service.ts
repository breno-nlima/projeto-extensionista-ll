import type { IServiceRepository } from "@/repositories/interfaces/service.repository.interface";
import type { IPastoralRepository } from "@/repositories/interfaces/pastoral.repository.interface";
import {
    summarizeServices,
    monthRange,
    validateReportMonth,
    type ReportCounts,
} from "@/business-rules/report.rules";
import { ok, fail, type Result } from "@/services/result";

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

export class ReportService {
    constructor(
        private readonly serviceRepo: IServiceRepository,
        private readonly pastoralRepo: IPastoralRepository
    ) {}

    // RN09 — pessoas atendidas numa pastoral, num mês.
    async getPastoralMonthlyReport(
        pastoralId: number,
        year: number,
        month: number
    ): Promise<Result<PastoralMonthReport>> {
        const monthCheck = validateReportMonth(year, month);
        if (!monthCheck.valid) return fail(monthCheck.reason);

        const pastoral = await this.pastoralRepo.findById(pastoralId);
        if (!pastoral) return fail("Pastoral não encontrada.");

        const { start, end } = monthRange(year, month);
        const records = await this.serviceRepo.findByPastoralAndPeriod(pastoralId, start, end);

        return ok({
            pastoralId,
            pastoralName: pastoral.name,
            year,
            month,
            ...summarizeServices(records),
        });
    }

    // RN08 — pessoas atendidas no geral (todas as pastorais), num mês.
    // Quem é atendido em duas pastorais conta UMA vez no total geral.
    async getOverallMonthlyReport(year: number, month: number): Promise<Result<OverallMonthReport>> {
        const monthCheck = validateReportMonth(year, month);
        if (!monthCheck.valid) return fail(monthCheck.reason);

        const { start, end } = monthRange(year, month);
        const pastorals = await this.pastoralRepo.findAll();

        const perPastoral = await Promise.all(
            pastorals.map(async (p) => ({
                pastoralId: p.id,
                pastoralName: p.name,
                records: await this.serviceRepo.findByPastoralAndPeriod(p.id, start, end),
            }))
        );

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
}