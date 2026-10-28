import type { IUserRepository } from "@/repositories/interfaces/user.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import type { IAgentRepository } from "@/repositories/interfaces/agent.repository.interface";
import type { ICredentialRepository } from "@/repositories/interfaces/credential.repository.interface";

export interface TxRepositories {
    userRepo: IUserRepository;
    recipientRepo: IRecipientRepository;
    agentRepo: IAgentRepository;
    credentialRepo: ICredentialRepository;
}

export interface IUnitOfWork {
    run<T>(fn: (repos: TxRepositories) => Promise<T>): Promise<T>;
}