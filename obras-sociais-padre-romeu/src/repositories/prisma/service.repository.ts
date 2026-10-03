import { prismaPostgres } from "@/lib/prisma.postgres";
import type {
  IServiceRepository,
  CreateServiceInput,
  Service,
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

export class ServiceRepository implements IServiceRepository {
  async create(data: CreateServiceInput): Promise<Service> {
    const raw = await prismaPostgres.service.create({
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
    const raw = await prismaPostgres.service.findMany({ where: { recipientId }, select: serviceSelect });
    return raw.map(toService);
  }

  async findByActivity(activityId: number): Promise<Service[]> {
    const raw = await prismaPostgres.service.findMany({ where: { activityId }, select: serviceSelect });
    return raw.map(toService);
  }

  async delete(id: number): Promise<void> {
    await prismaPostgres.service.delete({ where: { id } });
  }
}