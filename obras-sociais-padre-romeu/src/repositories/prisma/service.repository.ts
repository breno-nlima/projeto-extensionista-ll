import { prismaPostgres } from "@/lib/prisma.postgres";
import type { DbClient } from "@/lib/db-client";
import type {
    IServiceRepository,
    CreateServiceInput,
    Service,
    ServiceWithPastoral,
} from "@/repositories/interfaces/service.repository.interface";
import type { ServiceStatus } from "@/business-rules/services-status.rules";

const serviceSelect = {
    id: true,
    activityId: true,
    recipientId: true,
    serviceDate: true,
    observations: true,
    status: true,
    deliveryConfirmedAt: true,
    deliveryConfirmedById: true,
} as const;

type ServiceRaw = {
    id: number;
    activityId: number;
    recipientId: number | null;
    serviceDate: Date;
    observations: string | null;
    status: ServiceStatus;
    deliveryConfirmedAt: Date | null;
    deliveryConfirmedById: number | null;
};

function toService(raw: ServiceRaw): Service {
    return {
        id: raw.id,
        activityId: raw.activityId,
        recipientId: raw.recipientId,
        serviceDate: raw.serviceDate,
        notes: raw.observations,
        status: raw.status,
        deliveryConfirmedAt: raw.deliveryConfirmedAt,
        deliveryConfirmedById: raw.deliveryConfirmedById,
    };
}

const serviceWithPastoralSelect = {
    serviceDate: true,
    activity: { select: { pastoral: { select: { id: true, name: true } } } },
} as const;

type ServiceWithPastoralRaw = {
    serviceDate: Date;
    activity: { pastoral: { id: number; name: string } };
};

function toServiceWithPastoral(raw: ServiceWithPastoralRaw): ServiceWithPastoral {
    return {
        pastoralId: raw.activity.pastoral.id,
        pastoralName: raw.activity.pastoral.name,
        serviceDate: raw.serviceDate,
    };
}

export class ServiceRepository implements IServiceRepository {
    constructor(private readonly db: DbClient = prismaPostgres) {}

    async create(data: CreateServiceInput): Promise<Service> {
        const raw = await this.db.service.create({
            data: {
                activityId: data.activityId,
                recipientId: data.recipientId,
                serviceDate: data.serviceDate,
                observations: data.notes,
                status: data.status,
            },
            select: serviceSelect,
        });
        return toService(raw);
    }

    async findById(id: number): Promise<Service | null> {
        const raw = await this.db.service.findUnique({ where: { id }, select: serviceSelect });
        return raw ? toService(raw) : null;
    }

    async findByRecipient(recipientId: number): Promise<Service[]> {
        const raw = await this.db.service.findMany({ where: { recipientId }, select: serviceSelect });
        return raw.map(toService);
    }

    async findByActivity(activityId: number): Promise<Service[]> {
        const raw = await this.db.service.findMany({ where: { activityId }, select: serviceSelect });
        return raw.map(toService);
    }

    async delete(id: number): Promise<void> {
        await this.db.service.delete({ where: { id } });
    }

    async findByRecipientWithPastoral(recipientId: number): Promise<ServiceWithPastoral[]> {
        const raw = await this.db.service.findMany({
            where: { recipientId },
            select: serviceWithPastoralSelect,
        });
        return raw.map(toServiceWithPastoral);
    }

    async findByPastoralAndPeriod(pastoralId: number, start: Date, end: Date): Promise<Service[]> {
        const raw = await this.db.service.findMany({
            where: { activity: { pastoralId }, serviceDate: { gte: start, lte: end } },
            select: serviceSelect,
        });
        return raw.map(toService);
    }

    // Condição dentro do WHERE: se duas pessoas regularizam ao mesmo tempo, só uma vence.
    async regularize(id: number, recipientId: number): Promise<boolean> {
        const result = await this.db.service.updateMany({
            where: { id, status: "PENDENTE", recipientId: null },
            data: { recipientId, status: "CONFIRMADO" },
        });
        return result.count > 0;
    }

    async confirmDelivery(id: number, agentId: number, at: Date): Promise<boolean> {
        const result = await this.db.service.updateMany({
            where: { id, status: "CONFIRMADO", deliveryConfirmedAt: null },
            data: { deliveryConfirmedAt: at, deliveryConfirmedById: agentId },
        });
        return result.count > 0;
    }

    // NOVO — RN05
    async findServiceDatesByPastoralSince(
        pastoralId: number,
        since: Date
        ): Promise<{ recipientId: number; serviceDate: Date }[]> {
        const raw = await this.db.service.findMany({
            where: {
            activity: { pastoralId },
            recipientId: { not: null },
            status: "CONFIRMADO",
            serviceDate: { gte: since },
            },
            select: { recipientId: true, serviceDate: true },
        });
        return raw.map((r) => ({ recipientId: r.recipientId as number, serviceDate: r.serviceDate }));
    }
}