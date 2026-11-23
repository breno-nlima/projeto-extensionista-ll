import type { ZodType } from "zod";
import { handle, respond, validationError, payloadTooLarge } from "@/lib/http/respond";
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

export function parseId(raw: string): Parsed<number> {
    const value = Number(raw);
    if (!Number.isInteger(value) || value <= 0) {
        return { ok: false, response: validationError("Identificador inválido.") };
    }
    return { ok: true, data: value };
}

export async function readBodyLimited(request: Request, maxBytes: number): Promise<Parsed<Uint8Array>> {
    const tooLarge = () => ({
        ok: false as const,
        response: payloadTooLarge(`O arquivo excede o limite de ${Math.floor(maxBytes / 1024 / 1024)} MB.`),
    });

    const declared = Number(request.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > maxBytes) return tooLarge();
    if (!request.body) return { ok: false, response: validationError("Nenhum arquivo foi enviado.") };

    const reader = request.body.getReader();
    const chunks: Uint8Array[] = [];
    let total = 0;
    for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        total += value.byteLength;
        if (total > maxBytes) {
            await reader.cancel();
            return tooLarge();
        }
        chunks.push(value);
    }
    if (total === 0) return { ok: false, response: validationError("Nenhum arquivo foi enviado.") };

    const bytes = new Uint8Array(total);
    let offset = 0;
    for (const chunk of chunks) {
        bytes.set(chunk, offset);
        offset += chunk.byteLength;
    }
    return { ok: true, data: bytes };
}

export function emptyUpdate(data: object): Response | null {
    return Object.keys(data).length === 0 ? validationError("Informe ao menos um campo para atualizar.") : null;
}