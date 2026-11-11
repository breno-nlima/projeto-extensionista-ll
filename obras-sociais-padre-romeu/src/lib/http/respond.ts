import { statusFromCode } from "@/lib/http-status";
import type { FailureCode, Result } from "@/services/result";

type ErrorBody = {
    error: { code: FailureCode | "INTERNAL"; message: string; details?: unknown };
};

export function errorResponse(code: FailureCode, message: string, details?: unknown): Response {
    const body: ErrorBody = { error: { code, message, details } };
    return Response.json(body, { status: statusFromCode(code) });
}

// Falha de formato da requisição (Zod entra aqui nos controllers).
export function validationError(message: string, details?: unknown): Response {
    return errorResponse("VALIDATION", message, details);
}

// Resposta padrão de um service: sucesso vira { data }, falha vira { error } com o status certo.
export function respond<T>(result: Result<T>, successStatus = 200): Response {
    if (result.ok) return Response.json({ data: result.data }, { status: successStatus });
    return errorResponse(result.code, result.reason);
}

// Erro inesperado (banco fora do ar, bug): o detalhe vai para o log, nunca para quem chamou.
export function internalError(error: unknown): Response {
    console.error("Erro inesperado na requisição", error);
    const body: ErrorBody = { error: { code: "INTERNAL", message: "Erro interno. Tente novamente." } };
    return Response.json(body, { status: 500 });
}

// Envolve o corpo de um controller: qualquer exceção vira 500 sem vazar detalhes.
export async function handle(run: () => Promise<Response>): Promise<Response> {
    try {
        return await run();
    } catch (error) {
        return internalError(error);
    }
}

export function payloadTooLarge(message: string): Response {
    return Response.json({ error: { code: "VALIDATION", message } }, { status: 413 });
}