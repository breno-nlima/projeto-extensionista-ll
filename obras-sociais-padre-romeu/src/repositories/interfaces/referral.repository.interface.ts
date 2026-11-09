import type { ReferralStatus } from "@/business-rules/referral.rules";

export interface Referral {
    id: number;
    recipientId: number;
    recipientName: string;
    fromPastoralId: number;
    fromPastoralName: string;
    toPastoralId: number;
    toPastoralName: string;
    referredById: number | null;
    reason: string | null;
    status: ReferralStatus;
    createdAt: Date;
    resolvedAt: Date | null;
    fulfilledByServiceId: number | null;
}

export interface CreateReferralInput {
    recipientId: number;
    fromPastoralId: number;
    toPastoralId: number;
    referredById: number;
    reason?: string;
}

export interface IReferralRepository {
    create(data: CreateReferralInput): Promise<Referral>;
    findById(id: number): Promise<Referral | null>;
    findByRecipient(recipientId: number): Promise<Referral[]>; // mais recente primeiro
    findPendingByDestination(toPastoralId: number): Promise<Referral[]>; // mais antigo primeiro
    existsPending(recipientId: number, toPastoralId: number): Promise<boolean>;
    // false se já não estava pendente (evita cancelar duas vezes ou depois de atendido).
    cancel(id: number, at: Date): Promise<boolean>;
    // Dá baixa nos pendentes do beneficiário para essa pastoral. Devolve quantos foram atendidos.
    fulfillPending(recipientId: number, toPastoralId: number, serviceId: number, at: Date): Promise<number>;
}