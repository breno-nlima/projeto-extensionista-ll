import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
  IPastoralRepository,
  CreatePastoralInput,
  UpdatePastoralInput,
  Pastoral,
} from "@/repositories/interfaces/pastoral.repository.interface";
import type { EnrollmentMode } from "@/business-rules/services-status.rules";

const pastoralSelect = {
  id: true,
  name: true,
  description: true,
  areaExpertise: true,
  coordinatorId: true,
  coordinator: { select: { user: { select: { name: true } } } },
  enrollmentMode: true,
  capacity: true,
  absenceLimitMonths: true,
  justificationPreventsLoss: true,
  serviceLimitPerActivity: true,
} as const;

type PastoralRaw = {
  id: number;
  name: string;
  description: string | null;
  areaExpertise: string | null;
  coordinatorId: number;
  coordinator: { user: { name: string } };
  enrollmentMode: EnrollmentMode;
  capacity: number | null;
  absenceLimitMonths: number;
  justificationPreventsLoss: boolean;
  serviceLimitPerActivity: number | null;
};

function toPastoral(raw: PastoralRaw): Pastoral {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    areaOfWork: raw.areaExpertise,
    coordinatorId: raw.coordinatorId,
    coordinator: raw.coordinator,
    enrollmentMode: raw.enrollmentMode,
    capacity: raw.capacity,
    absenceLimitMonths: raw.absenceLimitMonths,
    justificationPreventsLoss: raw.justificationPreventsLoss,
    serviceLimitPerActivity: raw.serviceLimitPerActivity,
  };
}

export class PastoralRepository implements IPastoralRepository {
  constructor(private readonly db: DbClient = prismaPostgres) {}
  async create(data: CreatePastoralInput): Promise<Pastoral> {
    const raw = await this.db.pastoral.create({
      data: {
        name: data.name,
        description: data.description,
        areaExpertise: data.areaOfWork,
        coordinatorId: data.coordinatorId,
        enrollmentMode: data.enrollmentMode,
        capacity: data.capacity,
        absenceLimitMonths: data.absenceLimitMonths,
        justificationPreventsLoss: data.justificationPreventsLoss,
        serviceLimitPerActivity: data.serviceLimitPerActivity,
      },
      select: pastoralSelect,
    });
    return toPastoral(raw);
  }

  async findById(id: number): Promise<Pastoral | null> {
    const raw = await this.db.pastoral.findUnique({ where: { id }, select: pastoralSelect });
    return raw ? toPastoral(raw) : null;
  }

  async findAll(): Promise<Pastoral[]> {
    const raw = await this.db.pastoral.findMany({ select: pastoralSelect });
    return raw.map(toPastoral);
  }

  async update(id: number, data: UpdatePastoralInput): Promise<Pastoral> {
    const raw = await this.db.pastoral.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        areaExpertise: data.areaOfWork,
        coordinatorId: data.coordinatorId,
        enrollmentMode: data.enrollmentMode,
        capacity: data.capacity,
        absenceLimitMonths: data.absenceLimitMonths,
        justificationPreventsLoss: data.justificationPreventsLoss,
        serviceLimitPerActivity: data.serviceLimitPerActivity,
      },
      select: pastoralSelect,
    });
    return toPastoral(raw);
  }

  async delete(id: number): Promise<void> {
    await this.db.pastoral.delete({ where: { id } });
  }
}
