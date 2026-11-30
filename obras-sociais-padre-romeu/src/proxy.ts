import { NextResponse, type NextRequest } from "next/server";
import { verifySessionToken } from "@/lib/session-token";

// Rotas sem sessão. O cron usa segredo próprio, validado dentro da rota.
const PUBLIC_PATHS = [
    "/api/auth/login",
    "/api/auth/logout",
    "/api/auth/forgot-password",
    "/api/auth/set-password",
    "/api/chat",
    "/api/cron/",
    "/api/openapi.json",
    "/api/docs",
];

const MUTATING = new Set(["POST", "PUT", "PATCH", "DELETE"]);

function json(status: number, code: string, message: string) {
    return NextResponse.json({ error: { code, message } }, { status });
}

export async function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // CSRF: pedidos que alteram dados só valem se vierem do próprio site.
    if (MUTATING.has(request.method)) {
        const origin = request.headers.get("origin");
        if (origin && origin !== request.nextUrl.origin) {
            return json(403, "FORBIDDEN", "Origem não permitida.");
        }
    }

    if (PUBLIC_PATHS.some((p) => pathname === p || pathname.startsWith(p))) {
        return NextResponse.next();
    }

    const token = request.cookies.get("session")?.value;
    const session = token ? await verifySessionToken(token) : null;
    if (!session) return json(401, "UNAUTHENTICATED", "Faça login para continuar.");

    return NextResponse.next();
}

export const config = {
    matcher: ["/api/:path*"],
};