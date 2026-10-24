export type Result<T> = { ok: true; data: T } | { ok: false; reason: string };

export const ok = <T>(data: T): Result<T> => ({ ok: true, data });
export const fail = (reason: string): Result<never> => ({ ok: false, reason });

export type Actor = {
    userId: number;
    accessLevel: "AGENTE" | "COORDENADOR" | "EQUIPE_MEDICA";
};