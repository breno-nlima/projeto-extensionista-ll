export type ServiceStatus = "CONFIRMADO" | "PENDENTE" | "ANONIMO";
export type EnrollmentMode = "CONTINUOUS" | "ANNUAL" | "FREE_DEMAND" | "MONTHLY_QUOTA";

// RN16
export function decideServiceStatus(mode: EnrollmentMode, hasRecipient: boolean): ServiceStatus {
    if (hasRecipient) return "CONFIRMADO";
    return mode === "FREE_DEMAND" ? "ANONIMO" : "PENDENTE";
}

// RN16: só PENDENTE pode ser regularizado. Devolve a mensagem de erro, ou null se pode.
export function checkCanRegularize(status: ServiceStatus): string | null {
    if (status === "PENDENTE") return null;
    if (status === "ANONIMO") return "Atendimento anônimo não precisa de regularização.";
    return "O atendimento já está vinculado a um beneficiário.";
}

// RN17
export function checkCanConfirmDelivery(service: {
    status: ServiceStatus;
    deliveryConfirmedAt: Date | null;
}): string | null {
    if (service.status === "PENDENTE")
        return "Regularize o atendimento (vincule um beneficiário) antes de confirmar a entrega.";
    if (service.status === "ANONIMO")
        return "Atendimento anônimo não tem confirmação de entrega.";
    if (service.deliveryConfirmedAt !== null) return "A entrega já foi confirmada.";
    return null;
}

export function isActivityLimitReached(limit: number | null, currentCount: number): boolean {
    return limit !== null && currentCount >= limit;
}