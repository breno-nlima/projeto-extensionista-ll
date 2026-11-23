import { z } from "zod";
import { idSchema, dateOnly, dateTime } from "@/lib/http/schemas/common";

const enrollmentConfig = {
    enrollmentMode: z.enum(["CONTINUOUS", "ANNUAL", "FREE_DEMAND", "MONTHLY_QUOTA"]).optional(),
    capacity: z.number().int().positive().nullable().optional(), // null remove o limite (só no PATCH)
    absenceLimitMonths: z.number().int().min(1).max(12).optional(),
    justificationPreventsLoss: z.boolean().optional(),
    serviceLimitPerActivity: z.number().int().positive().nullable().optional(),
};

export const createPastoralSchema = z.object({
    name: z.string().trim().min(2).max(120),
    description: z.string().trim().max(1000).optional(),
    areaOfWork: z.string().trim().max(120).optional(),
    coordinatorId: idSchema,
    ...enrollmentConfig,
});

export const updatePastoralSchema = z.strictObject({
    name: z.string().trim().min(2).max(120).optional(),
    description: z.string().trim().max(1000).optional(),
    areaOfWork: z.string().trim().max(120).optional(),
    coordinatorId: idSchema.optional(),
    ...enrollmentConfig,
});

export const createActivitySchema = z.object({
    pastoralId: idSchema,
    responsibleAgentId: idSchema,
    activityType: z.string().trim().max(80).optional(),
    title: z.string().trim().min(2).max(150),
    dateTime: dateTime,
    location: z.string().trim().max(200).optional(),
});

export const updateActivitySchema = z.strictObject({
    responsibleAgentId: idSchema.optional(),
    activityType: z.string().trim().max(80).optional(),
    title: z.string().trim().min(2).max(150).optional(),
    dateTime: dateTime.optional(),
    location: z.string().trim().max(200).optional(),
});

export const joinPastoralSchema = z.object({
    agentId: idSchema,
    roleInPastoral: z.string().trim().max(100).optional(),
    startDate: dateOnly,
});

export const membersQuerySchema = z.object({
    activeOnly: z
        .enum(["true", "false"])
        .optional()
        .transform((value) => value !== "false"),
});

export const enrollmentsQuerySchema = z.object({
    status: z.enum(["ATIVO", "EM_ESPERA", "ENCERRADO"]).optional(),
});