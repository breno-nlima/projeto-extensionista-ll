import type { IUserRepository } from "@/repositories/interfaces/user.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";

export interface TxRepositories {
    userRepo: IUserRepository;
    recipientRepo: IRecipientRepository;
}

export interface IUnitOfWork {
    run<T>(fn: (repos: TxRepositories) => Promise<T>): Promise<T>;
}