// src/lib/auth.ts
// Autenticação mínima por JWT (HS256) com a biblioteca "jose".
// O token pode vir no cookie "token" ou no header "Authorization: Bearer <token>".

import { SignJWT, jwtVerify } from "jose";

const COOKIE_NAME = "token";
const MAX_AGE_SECONDS = 60 * 60 * 8; // 8 horas

export interface Session {
    userId: number;
}

function getSecret(): Uint8Array {
    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
        throw new Error("JWT_SECRET ausente ou curto demais (mínimo de 32 caracteres).");
    }
    return new TextEncoder().encode(secret);
    }

    /** Gera o token de sessão. Use na rota de login depois de validar a senha. */
    export async function createSessionToken(userId: number): Promise<string> {
    return new SignJWT({})
        .setProtectedHeader({ alg: "HS256" })
        .setSubject(String(userId))
        .setIssuedAt()
        .setExpirationTime(`${MAX_AGE_SECONDS}s`)
        .sign(getSecret());
    }

    /** Valor do header Set-Cookie para a resposta de login. */
    export function sessionCookie(token: string): string {
    const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
    return `${COOKIE_NAME}=${token}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${MAX_AGE_SECONDS}${secure}`;
    }

    function readToken(req: Request): string | null {
    const auth = req.headers.get("authorization");
    if (auth?.startsWith("Bearer ")) return auth.slice(7).trim();

    const cookie = req.headers.get("cookie");
    if (!cookie) return null;
    for (const part of cookie.split(";")) {
        const [name, ...rest] = part.trim().split("=");
        if (name === COOKIE_NAME) return rest.join("=");
    }
    return null;
    }

    /** Retorna a sessão do usuário autenticado, ou null se não houver token válido. */
    export async function getSession(req: Request): Promise<Session | null> {
    const token = readToken(req);
    if (!token) return null;

    // Fora do try de propósito: segredo ausente deve estourar erro (500 no log), não virar 401 silencioso
    const secret = getSecret();

    try {
        const { payload } = await jwtVerify(token, secret, { algorithms: ["HS256"] });
        const userId = Number(payload.sub);
        return Number.isInteger(userId) && userId > 0 ? { userId } : null;
    } catch {
        return null; // token inválido ou expirado
    }
}