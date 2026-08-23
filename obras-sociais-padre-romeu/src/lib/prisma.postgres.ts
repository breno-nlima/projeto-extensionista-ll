import { PrismaClient } from "@/generated/prisma-postgres/client";
import { PrismaPg } from "@prisma/adapter-pg";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL_POSTGRES! });

const globalForPrisma = globalThis as unknown as { prismaPostgres?: PrismaClient };

export const prismaPostgres =
    globalForPrisma.prismaPostgres ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prismaPostgres = prismaPostgres;