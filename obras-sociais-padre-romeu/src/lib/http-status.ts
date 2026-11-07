import type { FailureCode } from "@/services/result";

const STATUS_BY_CODE: Record<FailureCode, number> = {
    VALIDATION: 400,
    UNAUTHENTICATED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    EXTERNAL_FAILURE: 502,
};

export function statusFromCode(code: FailureCode): number {
    return STATUS_BY_CODE[code];
}