export type FailureCode =
    | "VALIDATION"
    | "UNAUTHENTICATED"
    | "FORBIDDEN"
    | "NOT_FOUND"
    | "CONFLICT"
    | "EXTERNAL_FAILURE";

export type Result<T> =
    | { ok: true; data: T }
    | { ok: false; code: FailureCode; reason: string };

export const ok = <T>(data: T): Result<T> => ({ ok: true, data });
export const fail = (
    codeOrReason: FailureCode | string,
    reason?: string
): Result<never> => {
    if (reason !== undefined) {
        return { ok: false, code: codeOrReason as FailureCode, reason };
    }
    return { ok: false, code: "VALIDATION", reason: codeOrReason };
};

export type Actor = {
    userId: number;
    accessLevel: "AGENTE" | "COORDENADOR" | "EQUIPE_MEDICA";
};