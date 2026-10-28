import bcrypt from "bcryptjs";
import type { IPasswordHasher } from "@/services/interfaces/security";

const COST = 12;

export class BcryptPasswordHasher implements IPasswordHasher {
    hash(plain: string): Promise<string> {
        return bcrypt.hash(plain, COST);
    }
    verify(plain: string, hash: string): Promise<boolean> {
        return bcrypt.compare(plain, hash);
    }
}