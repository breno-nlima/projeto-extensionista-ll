import { prismaPostgres } from "@/lib/prisma.postgres";
import type {
  IDependentRepository,
  CreateDependentInput,
  UpdateDependentInput,
  Dependent,
} from "@/repositories/interfaces/dependent.repository.interface";

const dependentSelect = {
  id: true,
  familyId: true,
  name: true,
  birthDate: true,
  kinship: true,
  observations: true,
} as const;

type DependentRaw = {
  id: number;
  familyId: number;
  name: string;
  birthDate: Date | null;
  kinship: string | null;
  observations: string | null;
};

function toDependent(raw: DependentRaw): Dependent {
  return {
    id: raw.id,
    familyId: raw.familyId,
    name: raw.name,
    birthDate: raw.birthDate,
    relationship: raw.kinship,
    notes: raw.observations,
  };
}

export class DependentRepository implements IDependentRepository {
  async create(data: CreateDependentInput): Promise<Dependent> {
    const raw = await prismaPostgres.dependent.create({
      data: {
        familyId: data.familyId,
        name: data.name,
        birthDate: data.birthDate,
        kinship: data.relationship,
        observations: data.notes,
      },
      select: dependentSelect,
    });
    return toDependent(raw);
  }

  async findById(id: number): Promise<Dependent | null> {
    const raw = await prismaPostgres.dependent.findUnique({ where: { id }, select: dependentSelect });
    return raw ? toDependent(raw) : null;
  }

  async findByFamily(familyId: number): Promise<Dependent[]> {
    const raw = await prismaPostgres.dependent.findMany({ where: { familyId }, select: dependentSelect });
    return raw.map(toDependent);
  }

  async update(id: number, data: UpdateDependentInput): Promise<Dependent> {
    const raw = await prismaPostgres.dependent.update({
      where: { id },
      data: {
        name: data.name,
        birthDate: data.birthDate,
        kinship: data.relationship,
        observations: data.notes,
      },
      select: dependentSelect,
    });
    return toDependent(raw);
  }

  async delete(id: number): Promise<void> {
    await prismaPostgres.dependent.delete({ where: { id } });
  }
}
