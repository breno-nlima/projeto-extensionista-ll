import { z } from "zod";

export const idSchema = z.number().int().positive();

// "2015-03-21" -> Date à meia-noite UTC
export const dateOnly = z.iso.date().transform((value) => new Date(`${value}T00:00:00.000Z`));

// "2026-11-10T14:30:00-03:00" -> Date (o fuso é obrigatório, para não haver ambiguidade)
export const dateTime = z.iso.datetime({ offset: true }).transform((value) => new Date(value));

// "2026-10" -> Date no primeiro dia do mês, UTC
export const monthOnly = z
    .string()
    .regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use o formato AAAA-MM.")
    .transform((value) => new Date(`${value}-01T00:00:00.000Z`));