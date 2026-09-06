import { prismaPostgres } from "@/lib/prisma.postgres";
import type {
  IAgentRepository,
  CreateAgentInput,
  UpdateAgentInput,
  Agent,
} from "@/repositories/interfaces/agent.repository.interface";

const agentSelect = {
  userId: true,
  function: true,
  entryDate: true,
  areaExpertise: true,
  user: { select: { name: true, cpf: true, email: true, phone: true } },
} as const;

// interface pública usa role/joinDate/areaOfWork; banco usa function/entryDate/areaExpertise
type AgentRaw = {
  userId: number;
  function: string | null;
  entryDate: Date | null;
  areaExpertise: string | null;
  user: { name: string; cpf: string; email: string | null; phone: string | null };
};

function toAgent(raw: AgentRaw): Agent {
  return {
    userId: raw.userId,
    role: raw.function,
    joinDate: raw.entryDate,
    areaOfWork: raw.areaExpertise,
    user: raw.user,
  };
}

export class AgentRepository implements IAgentRepository {
  async create(data: CreateAgentInput): Promise<Agent> {
    const created = await prismaPostgres.user.create({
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
          },
        },
      },
      select: { agent: { select: agentSelect } },
    });
    return toAgent(created.agent!);
  }

  async findById(userId: number): Promise<Agent | null> {
    const raw = await prismaPostgres.agent.findUnique({ where: { userId }, select: agentSelect });
    return raw ? toAgent(raw) : null;
  }

  async findAll(): Promise<Agent[]> {
    const raw = await prismaPostgres.agent.findMany({ select: agentSelect });
    return raw.map(toAgent);
  }

  async update(userId: number, data: UpdateAgentInput): Promise<Agent> {
    await prismaPostgres.$transaction([
      prismaPostgres.agent.update({
        where: { userId },
        data: { function: data.role, entryDate: data.joinDate, areaExpertise: data.areaOfWork },
      }),
      prismaPostgres.user.update({
        where: { id: userId },
        data: { name: data.name, phone: data.phone, email: data.email, address: data.address },
      }),
    ]);

    const raw = await prismaPostgres.agent.findUniqueOrThrow({ where: { userId }, select: agentSelect });
    return toAgent(raw);
  }

  async delete(userId: number): Promise<void> {
    await prismaPostgres.user.delete({ where: { id: userId } });
  }
}
