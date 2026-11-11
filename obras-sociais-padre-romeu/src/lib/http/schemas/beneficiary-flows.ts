import { z } from "zod";
import { idSchema, dateTime, monthOnly } from "@/lib/http/schemas/common";

export const imageAuthorizationSchema = z.object({
    authorizedBy: z.string().trim().min(2).max(150), // nome do responsável legal
    months: z.number().int().min(1).max(24).optional(), // padrão do service: 12
});

export const registerAttendanceSchema = z.object({
    activityId: idSchema,
    recipientId: idSchema.optional(), // sem ele: ANONIMO (demanda livre) ou PENDENTE
    serviceDate: dateTime,
    notes: z.string().trim().max(1000).optional(),
});

export const regularizeSchema = z.object({ recipientId: idSchema });

export const enrollSchema = z.object({ recipientId: idSchema, pastoralId: idSchema });

export const absenceSchema = z.object({
    month: monthOnly,
    reason: z.string().trim().min(3).max(500),
});

export const referralSchema = z.object({
    recipientId: idSchema,
    fromPastoralId: idSchema,
    toPastoralId: idSchema,
    reason: z.string().trim().max(500).optional(),
});