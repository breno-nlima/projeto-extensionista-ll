import { prismaPostgres } from "@/lib/prisma.postgres";
import type { IUnitOfWork, TxRepositories } from "@/services/interfaces/unit-of-work";
import { UserRepository } from "@/repositories/prisma/user.repository";
import { RecipientRepository } from "@/repositories/prisma/recipient.repository";
import { AgentRepository } from "@/repositories/prisma/agent.repository";
import { CredentialRepository } from "./prisma/credential.repository";

export class PrismaUnitOfWork implements IUnitOfWork {
    run<T>(fn: (repos: TxRepositories) => Promise<T>): Promise<T> {
        return prismaPostgres.$transaction((tx) =>
            fn({
                userRepo: new UserRepository(tx),
                recipientRepo: new RecipientRepository(tx),
                agentRepo: new AgentRepository(tx),
                credentialRepo: new CredentialRepository(tx),
            })
        );
    }
}