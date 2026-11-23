import { z } from "zod";
import { idSchema, dateOnly } from "@/lib/http/schemas/common";

export const registerReviewSchema = z.object({
    recipientId: idSchema,
    reviewedAt: dateOnly,
    homeVisit: z.boolean(),
    result: z.enum(["ELEGIVEL", "INELEGIVEL", "PENDENTE"]),
    observations: z.string().trim().max(2000).optional(), // obrigatória se INELEGIVEL (o service confere)
});

const year = z.coerce.number().int().min(2000).max(2100);
const month = z.coerce.number().int().min(1).max(12);

export const monthlyReportQuerySchema = z.object({ year, month });
export const annualReportQuerySchema = z.object({ year });
export const riskReportQuerySchema = z.object({
    year,
    month: month.optional(), // sem mês = ano inteiro
    pastoralId: z.coerce.number().int().positive().optional(), // sem pastoral = todas
});