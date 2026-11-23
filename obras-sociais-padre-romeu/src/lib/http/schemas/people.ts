import { z } from "zod";
import { idSchema, dateOnly } from "@/lib/http/schemas/common";

const accessLevelSchema = z.enum(["AGENTE", "COORDENADOR", "EQUIPE_MEDICA"]);

export const createAgentSchema = z.object({
    name: z.string().trim().min(2).max(150),
    cpf: z.string().trim().min(11).max(20),
    birthDate: dateOnly.optional(),
    phone: z.string().trim().max(30).optional(),
    email: z.string().trim().min(3).max(254), // é o login: obrigatório
    address: z.string().trim().max(300).optional(),
    role: z.string().trim().max(100).optional(),
    joinDate: dateOnly.optional(),
    areaOfWork: z.string().trim().max(120).optional(),
    accessLevel: accessLevelSchema.optional(),
});

export const updateAgentSchema = z.strictObject({
    name: z.string().trim().min(2).max(150).optional(),
    phone: z.string().trim().max(30).optional(),
    email: z.string().trim().min(3).max(254).optional(),
    address: z.string().trim().max(300).optional(),
    role: z.string().trim().max(100).optional(),
    joinDate: dateOnly.optional(),
    areaOfWork: z.string().trim().max(120).optional(),
    accessLevel: accessLevelSchema.optional(),
});

export const createFamilySchema = z.object({
    responsibleName: z.string().trim().min(2).max(150),
    address: z.string().trim().max(300).optional(),
    totalFamilyIncome: z.number().nonnegative().optional(),
    memberCount: z.number().int().positive().optional(),
});

export const updateFamilySchema = z.strictObject({
    responsibleName: z.string().trim().min(2).max(150).optional(),
    address: z.string().trim().max(300).optional(),
    totalFamilyIncome: z.number().nonnegative().optional(),
    memberCount: z.number().int().positive().optional(),
});

export const createDependentSchema = z.object({
    familyId: idSchema,
    name: z.string().trim().min(2).max(150),
    birthDate: dateOnly.optional(),
    relationship: z.string().trim().max(80).optional(),
    notes: z.string().trim().max(1000).optional(),
});

export const updateDependentSchema = z.strictObject({
    name: z.string().trim().min(2).max(150).optional(),
    birthDate: dateOnly.optional(),
    relationship: z.string().trim().max(80).optional(),
    notes: z.string().trim().max(1000).optional(),
});