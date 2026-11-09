import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
  IAgentRepository,
  CreateAgentInput,
  UpdateAgentInput,
  Agent,
  AgentAccessLevel,
} from "@/repositories/interfaces/agent.repository.interface";

const agentSelect = {
  userId: true,
  function: true,
  entryDate: true,
  areaExpertise: true,
  accessLevel: true,
  user: { select: { name: true, cpf: true, email: true, phone: true, address: true } },
} as const;

type AgentRaw = {
  userId: number;
  function: string | null;
  entryDate: Date | null;
  areaExpertise: string | null;
  accessLevel: AgentAccessLevel;
  user: { name: string; cpf: string | null; email: string | null; phone: string | null; address: string | null };
};

function toAgent(raw: AgentRaw): Agent {
  return {
    userId: raw.userId,
    role: raw.function,
    joinDate: raw.entryDate,
    areaOfWork: raw.areaExpertise,
    accessLevel: raw.accessLevel,
    user: raw.user,
  };
}

export class AgentRepository implements IAgentRepository {
  constructor(private readonly db: DbClient = prismaPostgres) {}

  async create(data: CreateAgentInput): Promise<Agent> {
    const created = await this.db.user.create({
      data: {
        name: data.name,
        cpf: data.cpf,
        birthDate: data.birthDate,
        phone: data.phone,
        email: data.email,
        address: data.address,
        userType: "AGENTE",
        agent: {
          create: {
            function: data.role,
            entryDate: data.joinDate,
            areaExpertise: data.areaOfWork,
            accessLevel: data.accessLevel ?? "AGENTE",
          },
        },
      },
      select: { agent: { select: agentSelect } },
    });
    return toAgent(created.agent!);
  }

  async findById(userId: number): Promise<Agent | null> {
    const raw = await this.db.agent.findUnique({ where: { userId }, select: agentSelect });
    return raw ? toAgent(raw) : null;
  }

  async findAll(): Promise<Agent[]> {
    const raw = await this.db.agent.findMany({ select: agentSelect });
    return raw.map(toAgent);
  }

  async update(userId: number, data: UpdateAgentInput): Promise<Agent> {
    const raw = await this.db.agent.update({
      where: { userId },
      data: {
        function: data.role,
        entryDate: data.joinDate,
        areaExpertise: data.areaOfWork,
        accessLevel: data.accessLevel,
        user: {
          update: { name: data.name, phone: data.phone, email: data.email, address: data.address },
        },
      },
      select: agentSelect,
    });
    return toAgent(raw);
  }

  async delete(userId: number): Promise<void> {
    await this.db.agent.delete({ where: { userId } });
    await this.db.user.delete({ where: { id: userId } });
  }
}