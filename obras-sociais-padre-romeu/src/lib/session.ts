import { cookies } from "next/headers";
import { container } from "@/lib/container";
import {
    SESSION_MAX_AGE_SECONDS,
    createSessionToken,
    verifySessionToken,
} from "@/lib/session-token";
import { fail, type Result } from "@/services/result";
import type { Actor } from "@/services/result"; 

export const SESSION_COOKIE = "session";

const cookieOptions = {
    httpOnly: true, // JavaScript do navegador não lê o cookie
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/",
};

export async function setSessionCookie(userId: number): Promise<void> {
    const token = await createSessionToken(userId);
    const store = await cookies();
    store.set(SESSION_COOKIE, token, { ...cookieOptions, maxAge: SESSION_MAX_AGE_SECONDS });
}

export async function clearSessionCookie(): Promise<void> {
    const store = await cookies();
    store.set(SESSION_COOKIE, "", { ...cookieOptions, maxAge: 0 });
}

// Valida o cookie e relê o nível de acesso no banco (rebaixar/excluir agente vale na hora).
export async function requireActor(): Promise<Result<Actor>> {
    const store = await cookies();
    const token = store.get(SESSION_COOKIE)?.value;
    if (!token) return fail("UNAUTHENTICATED", "Faça login para continuar.");

    const session = await verifySessionToken(token);
    if (!session) return fail("UNAUTHENTICATED", "Sessão inválida ou expirada.");

    return container.authService.resolveActor(session.userId, session.issuedAt);
}