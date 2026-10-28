import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
  IActivityRepository,
  CreateActivityInput,
  UpdateActivityInput,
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
  constructor(private readonly db: DbClient = prismaPostgres) {}
  async create(data: CreateActivityInput): Promise<Activity> {
    return this.db.activity.create({ data, select: activitySelect });
  }

  async findById(id: number): Promise<Activity | null> {
    return this.db.activity.findUnique({ where: { id }, select: activitySelect });
  }

  async findByPastoral(pastoralId: number): Promise<Activity[]> {
    return this.db.activity.findMany({ where: { pastoralId }, select: activitySelect });
  }

  async update(id: number, data: UpdateActivityInput): Promise<Activity> {
    return this.db.activity.update({ where: { id }, data, select: activitySelect });
  }

  async existsByResponsibleAgent(agentId: number): Promise<boolean> {
    return (await this.db.activity.count({ where: { responsibleAgentId: agentId } })) > 0;
  }

  async delete(id: number): Promise<void> {
    await this.db.activity.delete({ where: { id } });
  }
}
