import type { ZodType } from "zod";
import { handle, respond, validationError } from "@/lib/http/respond";
import { requireActor } from "@/lib/session";
import type { Actor } from "@/services/result";

// Exige sessão válida; qualquer exceção vira 500 sem vazar detalhes.
export function withActor(run: (actor: Actor) => Promise<Response>): Promise<Response> {
    return handle(async () => {
        const auth = await requireActor();
        if (!auth.ok) return respond(auth);
        return run(auth.data);
    });
}

type Parsed<T> = { ok: true; data: T } | { ok: false; response: Response };

export async function parseBody<T>(request: Request, schema: ZodType<T>): Promise<Parsed<T>> {
    let raw: unknown;
    try {
        raw = await request.json();
    } catch {
        return { ok: false, response: validationError("Corpo da requisição não é um JSON válido.") };
    }
    const parsed = schema.safeParse(raw);
    if (!parsed.success) {
        return {
            ok: false,
            response: validationError(
                "Dados inválidos.",
                parsed.error.issues.map((i) => ({ campo: i.path.join("."), mensagem: i.message }))
            ),
        };
    }
    return { ok: true, data: parsed.data };
}

export function parseQuery<T>(url: URL, schema: ZodType<T>): Parsed<T> {
    const parsed = schema.safeParse(Object.fromEntries(url.searchParams));
    if (!parsed.success) {
        return {
            ok: false,
            response: validationError(
                "Parâmetros inválidos.",
                parsed.error.issues.map((i) => ({ campo: i.path.join("."), mensagem: i.message }))
            ),
        };
    }
    return { ok: true, data: parsed.data };
}