import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
  IServiceRepository,
  CreateServiceInput,
  Service,
  ServiceWithPastoral,
} from "@/repositories/interfaces/service.repository.interface";

const serviceSelect = {
  id: true,
  activityId: true,
  recipientId: true,
  serviceDate: true,
  observations: true,
} as const;

type ServiceRaw = {
  id: number;
  activityId: number;
  recipientId: number | null;
  serviceDate: Date;
  observations: string | null;
};

function toService(raw: ServiceRaw): Service {
  return {
    id: raw.id,
    activityId: raw.activityId,
    recipientId: raw.recipientId,
    serviceDate: raw.serviceDate,
    notes: raw.observations,
  };
}

// NOVO — select pra RN06
const serviceWithPastoralSelect = {
  serviceDate: true,
  activity: {
    select: {
      pastoral: { select: { id: true, name: true } },
    },
  },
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
      },
      select: serviceSelect,
    });
    return toService(raw);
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

  // NOVO — RN06
  async findByRecipientWithPastoral(recipientId: number): Promise<ServiceWithPastoral[]> {
    const raw = await this.db.service.findMany({
      where: { recipientId },
      select: serviceWithPastoralSelect,
    });
    return raw.map(toServiceWithPastoral);
  }

  // NOVO — RN08/RN09
  async findByPastoralAndPeriod(pastoralId: number, start: Date, end: Date): Promise<Service[]> {
    const raw = await this.db.service.findMany({
      where: {
        activity: { pastoralId },
        serviceDate: { gte: start, lte: end },
      },
      select: serviceSelect,
    });
    return raw.map(toService);
  }
}