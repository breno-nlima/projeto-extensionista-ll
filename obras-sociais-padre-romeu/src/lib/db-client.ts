import type { prismaPostgres } from "@/lib/prisma.postgres";

// Cliente "normal" ou o de dentro de uma transação (que não tem $transaction etc.).
export type DbClient = Omit<
    typeof prismaPostgres,
    "$connect" | "$disconnect" | "$on" | "$transaction" | "$extends"
>;