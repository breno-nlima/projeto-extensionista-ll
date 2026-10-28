import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
  IPerformanceRepository,
  CreatePerformanceInput,
  Performance,
  PastoralMember,
} from "@/repositories/interfaces/performance.repository.interface";

const performanceSelect = {
  agentId: true,
  pastoralId: true,
  rolePastoral: true,
  startDate: true,
  endDate: true,
  status: true,
} as const;

type PerformanceRaw = {
  agentId: number;
  pastoralId: number;
  rolePastoral: string | null;
  startDate: Date;
  endDate: Date | null;
  status: string | null;
};

function toPerformance(raw: PerformanceRaw): Performance {
  return {
    agentId: raw.agentId,
    pastoralId: raw.pastoralId,
    roleInPastoral: raw.rolePastoral,
    startDate: raw.startDate,
    endDate: raw.endDate,
    status: raw.status,
  };
}

const memberSelect = {
    agentId: true,
    rolePastoral: true,
    startDate: true,
    endDate: true,
    status: true,
    agent: { select: { user: { select: { name: true } } } },
} as const;

type MemberRaw = {
    agentId: number;
    rolePastoral: string | null;
    startDate: Date;
    endDate: Date | null;
    status: string | null;
    agent: { user: { name: string } };
};

function toMember(raw: MemberRaw): PastoralMember {
    return {
        agentId: raw.agentId,
        name: raw.agent.user.name,
        roleInPastoral: raw.rolePastoral,
        startDate: raw.startDate,
        endDate: raw.endDate,
        status: raw.status,
    };
}

export class PerformanceRepository implements IPerformanceRepository {
  constructor(private readonly db: DbClient = prismaPostgres) {}
  async create(data: CreatePerformanceInput): Promise<Performance> {
    const raw = await this.db.performance.create({
      data: {
        agentId: data.agentId,
        pastoralId: data.pastoralId,
        rolePastoral: data.roleInPastoral,
        startDate: data.startDate,
      },
      select: performanceSelect,
    });
    return toPerformance(raw);
  }

  async findByKey(agentId: number, pastoralId: number): Promise<Performance | null> {
    const raw = await this.db.performance.findUnique({
      where: { agentId_pastoralId: { agentId, pastoralId } },
      select: performanceSelect,
    });
    return raw ? toPerformance(raw) : null;
  }

  async findByPastoral(pastoralId: number): Promise<Performance[]> {
    const raw = await this.db.performance.findMany({ where: { pastoralId }, select: performanceSelect });
    return raw.map(toPerformance);
  }

  async findByAgent(agentId: number): Promise<Performance[]> {
    const raw = await this.db.performance.findMany({ where: { agentId }, select: performanceSelect });
    return raw.map(toPerformance);
  }

  async findMembersByPastoral(pastoralId: number): Promise<PastoralMember[]> {
    const raw = await this.db.performance.findMany({
        where: { pastoralId },
        select: memberSelect,
        orderBy: { startDate: "asc" },
    });
    return raw.map(toMember);
  }

  async reactivate(
    agentId: number,
    pastoralId: number,
    data: { startDate: Date; roleInPastoral?: string }
  ): Promise<Performance> {
      const raw = await this.db.performance.update({
          where: { agentId_pastoralId: { agentId, pastoralId } },
          data: {
              status: null,
              endDate: null,
              startDate: data.startDate,
              rolePastoral: data.roleInPastoral, // undefined = mantém a função antiga
          },
          select: performanceSelect,
      });
      return toPerformance(raw);
  }

  async finish(agentId: number, pastoralId: number): Promise<Performance> {
    const raw = await this.db.performance.update({
      where: { agentId_pastoralId: { agentId, pastoralId } },
      data: { status: "inativo", endDate: new Date() },
      select: performanceSelect,
    });
    return toPerformance(raw);
  }
}
