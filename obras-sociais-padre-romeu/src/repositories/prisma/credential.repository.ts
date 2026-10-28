import { prismaPostgres } from "@/lib/prisma.postgres";
import type { DbClient } from "@/lib/db-client";
import type { TokenPurpose } from "@/business-rules/auth.rules";
import type { AgentAccessLevel } from "@/repositories/interfaces/agent.repository.interface";
import type {
    ICredentialRepository,
    AgentCredentials,
    PasswordTokenRecord,
} from "@/repositories/interfaces/credential.repository.interface";

const credentialsSelect = {
    userId: true,
    accessLevel: true,
    passwordHash: true,
    passwordChangedAt: true,
    user: { select: { name: true, email: true } },
} as const;

type CredentialsRaw = {
    userId: number;
    accessLevel: AgentAccessLevel;
    passwordHash: string | null;
    passwordChangedAt: Date | null;
    user: { name: string; email: string | null };
};

function toCredentials(raw: CredentialsRaw): AgentCredentials {
    return {
        userId: raw.userId,
        name: raw.user.name,
        email: raw.user.email,
        accessLevel: raw.accessLevel,
        passwordHash: raw.passwordHash,
        passwordChangedAt: raw.passwordChangedAt,
    };
}

const tokenSelect = { id: true, agentId: true, purpose: true, expiresAt: true, usedAt: true } as const;

export class CredentialRepository implements ICredentialRepository {
    constructor(private readonly db: DbClient = prismaPostgres) {}

    async findCredentialsByEmail(email: string): Promise<AgentCredentials | null> {
        const raw = await this.db.agent.findFirst({
            where: { user: { email: { equals: email, mode: "insensitive" } } },
            select: credentialsSelect,
        });
        return raw ? toCredentials(raw) : null;
    }

    async findCredentialsById(userId: number): Promise<AgentCredentials | null> {
        const raw = await this.db.agent.findUnique({ where: { userId }, select: credentialsSelect });
        return raw ? toCredentials(raw) : null;
    }

    async setPassword(userId: number, passwordHash: string, changedAt: Date): Promise<void> {
        await this.db.agent.update({
            where: { userId },
            data: { passwordHash, passwordChangedAt: changedAt },
        });
    }

    async createToken(data: {
        agentId: number;
        tokenHash: string;
        purpose: TokenPurpose;
        expiresAt: Date;
    }): Promise<void> {
        await this.db.passwordToken.create({ data });
    }

    async findTokenByHash(tokenHash: string): Promise<PasswordTokenRecord | null> {
        return this.db.passwordToken.findUnique({ where: { tokenHash }, select: tokenSelect });
    }

    async consumeToken(id: number, usedAt: Date): Promise<boolean> {
        const result = await this.db.passwordToken.updateMany({
            where: { id, usedAt: null },
            data: { usedAt },
        });
        return result.count === 1;
    }

    async invalidateOpenTokens(agentId: number, usedAt: Date, purpose?: TokenPurpose): Promise<void> {
        await this.db.passwordToken.updateMany({
            where: { agentId, usedAt: null, ...(purpose ? { purpose } : {}) },
            data: { usedAt },
        });
    }

    async findTokenDatesSince(agentId: number, since: Date): Promise<Date[]> {
        const rows = await this.db.passwordToken.findMany({
            where: { agentId, createdAt: { gte: since } },
            select: { createdAt: true },
        });
        return rows.map((row) => row.createdAt);
    }
}