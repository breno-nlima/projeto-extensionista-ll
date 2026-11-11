import { z } from "zod";

const riskSchema = z.enum(["BAIXO", "MEDIO", "ALTO"]);

// Data de nascimento chega como "2015-03-21" e vira Date à meia-noite UTC.
const birthDateSchema = z.iso
    .date()
    .transform((value) => new Date(`${value}T00:00:00.000Z`));

export const createRecipientSchema = z.object({
    name: z.string().trim().min(2).max(150),
    cpf: z.string().trim().max(20).optional(), // formato e dígitos são validados no service
    birthDate: birthDateSchema.optional(),
    phone: z.string().trim().max(30).optional(),
    email: z.string().trim().max(254).optional(),
    address: z.string().trim().max(300).optional(),
    familyId: z.number().int().positive(),
    vulnerabilityStatus: z.string().trim().max(200).optional(),
    vulnerabilityRisk: riskSchema.optional(),
    individualIncome: z.number().nonnegative().optional(),
    notes: z.string().trim().max(2000).optional(),
    // RN12: true = "é outra pessoa, cadastre mesmo assim" depois do aviso de duplicidade
    confirmDuplicate: z.boolean().optional(),
});

// CPF e data de nascimento não mudam depois do cadastro. Campo desconhecido é rejeitado.
export const updateRecipientSchema = z.strictObject({
    name: z.string().trim().min(2).max(150).optional(),
    phone: z.string().trim().max(30).optional(),
    email: z.string().trim().max(254).optional(),
    address: z.string().trim().max(300).optional(),
    familyId: z.number().int().positive().optional(),
    vulnerabilityStatus: z.string().trim().max(200).optional(),
    vulnerabilityRisk: riskSchema.optional(),
    individualIncome: z.number().nonnegative().optional(),
    notes: z.string().trim().max(2000).optional(),
});

export const whatsappConsentSchema = z.object({
    consented: z.boolean(),
});