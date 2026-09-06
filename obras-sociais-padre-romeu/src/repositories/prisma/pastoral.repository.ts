import { prismaPostgres } from "@/lib/prisma.postgres";
import type {
  IPastoralRepository,
  CreatePastoralInput,
  UpdatePastoralInput,
  Pastoral,
} from "@/repositories/interfaces/pastoral.repository.interface";

const pastoralSelect = {
  id: true,
  name: true,
  description: true,
  areaExpertise: true,
  coordinatorId: true,
  coordinator: { select: { user: { select: { name: true } } } },
} as const;

type PastoralRaw = {
  id: number;
  name: string;
  description: string | null;
  areaExpertise: string | null;
  coordinatorId: number;
  coordinator: { user: { name: string } };
};

function toPastoral(raw: PastoralRaw): Pastoral {
  return {
    id: raw.id,
    name: raw.name,
    description: raw.description,
    areaOfWork: raw.areaExpertise,
    coordinatorId: raw.coordinatorId,
    coordinator: raw.coordinator,
  };
}

export class PastoralRepository implements IPastoralRepository {
  async create(data: CreatePastoralInput): Promise<Pastoral> {
    const raw = await prismaPostgres.pastoral.create({
      data: {
        name: data.name,
        description: data.description,
        areaExpertise: data.areaOfWork,
        coordinatorId: data.coordinatorId,
      },
      select: pastoralSelect,
    });
    return toPastoral(raw);
  }

  async findById(id: number): Promise<Pastoral | null> {
    const raw = await prismaPostgres.pastoral.findUnique({ where: { id }, select: pastoralSelect });
    return raw ? toPastoral(raw) : null;
  }

  async findAll(): Promise<Pastoral[]> {
    const raw = await prismaPostgres.pastoral.findMany({ select: pastoralSelect });
    return raw.map(toPastoral);
  }

  async update(id: number, data: UpdatePastoralInput): Promise<Pastoral> {
    const raw = await prismaPostgres.pastoral.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        areaExpertise: data.areaOfWork,
        coordinatorId: data.coordinatorId,
      },
      select: pastoralSelect,
    });
    return toPastoral(raw);
  }

  async delete(id: number): Promise<void> {
    await prismaPostgres.pastoral.delete({ where: { id } });
  }
}
