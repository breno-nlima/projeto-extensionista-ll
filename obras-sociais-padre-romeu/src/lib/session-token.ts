import { SignJWT, jwtVerify } from "jose";

export const SESSION_MAX_AGE_SECONDS = 8 * 60 * 60; // 8 horas

function getSecret(): Uint8Array {
    const secret = process.env.SESSION_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error("Defina SESSION_SECRET no .env com pelo menos 32 caracteres.");
    }
    return new TextEncoder().encode(secret);
}

export async function createSessionToken(userId: number): Promise<string> {
    return new SignJWT({})
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(String(userId))
        .setIssuedAt()
        .setExpirationTime(`${SESSION_MAX_AGE_SECONDS}s`)
        .sign(getSecret());
}

// null se o token for inválido, adulterado ou estiver vencido.
export async function verifySessionToken(token: string): Promise<{ userId: number; issuedAt: Date } | null> {
    try {
        const { payload } = await jwtVerify(token, getSecret(), { algorithms: ["HS256"] });
        const userId = Number(payload.sub);
        if (!Number.isInteger(userId) || typeof payload.iat !== "number") return null;
        return { userId, issuedAt: new Date(payload.iat * 1000) };
    } catch {
        return null;
    }
}