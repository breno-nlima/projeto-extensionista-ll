import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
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
  constructor(private readonly db: DbClient = prismaPostgres) {}
  async create(data: CreateDependentInput): Promise<Dependent> {
    const raw = await this.db.dependent.create({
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
    const raw = await this.db.dependent.findUnique({ where: { id }, select: dependentSelect });
    return raw ? toDependent(raw) : null;
  }

  async findByFamily(familyId: number): Promise<Dependent[]> {
    const raw = await this.db.dependent.findMany({ where: { familyId }, select: dependentSelect });
    return raw.map(toDependent);
  }

  async update(id: number, data: UpdateDependentInput): Promise<Dependent> {
    const raw = await this.db.dependent.update({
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
    await this.db.dependent.delete({ where: { id } });
  }
}
