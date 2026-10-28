import type { AgentAccessLevel } from "@/repositories/interfaces/agent.repository.interface";
import type { TokenPurpose } from "@/business-rules/auth.rules";

export interface AgentCredentials {
    userId: number;
    name: string;
    email: string | null;
    accessLevel: AgentAccessLevel;
    passwordHash: string | null;
    passwordChangedAt: Date | null;
}

export interface PasswordTokenRecord {
    id: number;
    agentId: number;
    purpose: TokenPurpose;
    expiresAt: Date;
    usedAt: Date | null;
}

export interface ICredentialRepository {
    findCredentialsByEmail(email: string): Promise<AgentCredentials | null>;
    findCredentialsById(userId: number): Promise<AgentCredentials | null>;
    setPassword(userId: number, passwordHash: string, changedAt: Date): Promise<void>;

    createToken(data: { agentId: number; tokenHash: string; purpose: TokenPurpose; expiresAt: Date }): Promise<void>;
    findTokenByHash(tokenHash: string): Promise<PasswordTokenRecord | null>;
    consumeToken(id: number, usedAt: Date): Promise<boolean>;
    invalidateOpenTokens(agentId: number, usedAt: Date, purpose?: TokenPurpose): Promise<void>;
    findTokenDatesSince(agentId: number, since: Date): Promise<Date[]>;
}