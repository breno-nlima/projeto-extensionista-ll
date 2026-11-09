export type ReferralStatus = "PENDENTE" | "ATENDIDO" | "CANCELADO";

// Devolve a mensagem de erro, ou null se o encaminhamento é válido.
export function validateReferral(input: {
    fromPastoralId: number;
    toPastoralId: number;
}): string | null {
    if (input.fromPastoralId === input.toPastoralId) {
        return "A pastoral de origem e a de destino devem ser diferentes.";
    }
    return null;
}

// Cancelar: quem criou o encaminhamento ou um coordenador.
export function canCancelReferral(
    actor: { userId: number; accessLevel: string },
    referral: { referredById: number | null }
): boolean {
    return actor.accessLevel === "COORDENADOR" || referral.referredById === actor.userId;
}