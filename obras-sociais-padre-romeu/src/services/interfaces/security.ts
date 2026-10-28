export interface IPasswordHasher {
    hash(plain: string): Promise<string>;
    verify(plain: string, hash: string): Promise<boolean>;
}

export interface ITokenGenerator {
    // "token" vai no link do e-mail; "tokenHash" é o que fica no banco.
    generate(): { token: string; tokenHash: string };
    hash(token: string): string;
}