import { prismaPostgres } from "@/lib/prisma.postgres";
import type {
  IActivityRepository,
  CreateActivityInput,
  Activity,
} from "@/repositories/interfaces/activity.repository.interface";

// Activity bate 1:1 com o schema (nenhum campo renomeado, sem Decimal) — sem função de conversão
const activitySelect = {
  id: true,
  pastoralId: true,
  responsibleAgentId: true,
  activityType: true,
  title: true,
  dateTime: true,
  location: true,
} as const;

export class ActivityRepository implements IActivityRepository {
  async create(data: CreateActivityInput): Promise<Activity> {
    return prismaPostgres.activity.create({ data, select: activitySelect });
  }

  async findById(id: number): Promise<Activity | null> {
    return prismaPostgres.activity.findUnique({ where: { id }, select: activitySelect });
  }

  async findByPastoral(pastoralId: number): Promise<Activity[]> {
    return prismaPostgres.activity.findMany({ where: { pastoralId }, select: activitySelect });
  }

  async delete(id: number): Promise<void> {
    await prismaPostgres.activity.delete({ where: { id } });
  }
}
