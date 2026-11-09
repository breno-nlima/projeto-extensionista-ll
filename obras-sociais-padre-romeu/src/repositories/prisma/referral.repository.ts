import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
    IReferralRepository,
    CreateReferralInput,
    Referral,
} from "@/repositories/interfaces/referral.repository.interface";
import type { ReferralStatus } from "@/business-rules/referral.rules";

const referralSelect = {
    id: true,
    recipientId: true,
    fromPastoralId: true,
    toPastoralId: true,
    referredById: true,
    reason: true,
    status: true,
    createdAt: true,
    resolvedAt: true,
    fulfilledByServiceId: true,
    recipient: { select: { user: { select: { name: true } } } },
    fromPastoral: { select: { name: true } },
    toPastoral: { select: { name: true } },
} as const;

type ReferralRaw = {
    id: number;
    recipientId: number;
    fromPastoralId: number;
    toPastoralId: number;
    referredById: number | null;
    reason: string | null;
    status: ReferralStatus;
    createdAt: Date;
    resolvedAt: Date | null;
    fulfilledByServiceId: number | null;
    recipient: { user: { name: string } };
    fromPastoral: { name: string };
    toPastoral: { name: string };
};

function toReferral(raw: ReferralRaw): Referral {
    return {
        id: raw.id,
        recipientId: raw.recipientId,
        recipientName: raw.recipient.user.name,
        fromPastoralId: raw.fromPastoralId,
        fromPastoralName: raw.fromPastoral.name,
        toPastoralId: raw.toPastoralId,
        toPastoralName: raw.toPastoral.name,
        referredById: raw.referredById,
        reason: raw.reason,
        status: raw.status,
        createdAt: raw.createdAt,
        resolvedAt: raw.resolvedAt,
        fulfilledByServiceId: raw.fulfilledByServiceId,
    };
}

export class ReferralRepository implements IReferralRepository {
    constructor(private readonly db: DbClient = prismaPostgres) {}

    async create(data: CreateReferralInput): Promise<Referral> {
        const raw = await this.db.referral.create({
        data: {
            recipientId: data.recipientId,
            fromPastoralId: data.fromPastoralId,
            toPastoralId: data.toPastoralId,
            referredById: data.referredById,
            reason: data.reason,
        },
        select: referralSelect,
        });
        return toReferral(raw);
    }

    async findById(id: number): Promise<Referral | null> {
        const raw = await this.db.referral.findUnique({ where: { id }, select: referralSelect });
        return raw ? toReferral(raw) : null;
    }

    async findByRecipient(recipientId: number): Promise<Referral[]> {
        const raw = await this.db.referral.findMany({
        where: { recipientId },
        orderBy: { createdAt: "desc" },
        select: referralSelect,
        });
        return raw.map(toReferral);
    }

    async findPendingByDestination(toPastoralId: number): Promise<Referral[]> {
        const raw = await this.db.referral.findMany({
        where: { toPastoralId, status: "PENDENTE" },
        orderBy: { createdAt: "asc" },
        select: referralSelect,
        });
        return raw.map(toReferral);
    }

    async existsPending(recipientId: number, toPastoralId: number): Promise<boolean> {
        return (await this.db.referral.count({ where: { recipientId, toPastoralId, status: "PENDENTE" } })) > 0;
    }

    async cancel(id: number, at: Date): Promise<boolean> {
        const result = await this.db.referral.updateMany({
        where: { id, status: "PENDENTE" },
        data: { status: "CANCELADO", resolvedAt: at },
        });
        return result.count > 0;
    }

    async fulfillPending(
        recipientId: number,
        toPastoralId: number,
        serviceId: number,
        at: Date
    ): Promise<number> {
        const result = await this.db.referral.updateMany({
        where: { recipientId, toPastoralId, status: "PENDENTE" },
        data: { status: "ATENDIDO", resolvedAt: at, fulfilledByServiceId: serviceId },
        });
        return result.count;
    }
}