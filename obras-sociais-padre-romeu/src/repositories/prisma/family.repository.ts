import { prismaPostgres } from "@/lib/prisma.postgres";
import type {
  IFamilyRepository,
  CreateFamilyInput,
  UpdateFamilyInput,
  Family,
} from "@/repositories/interfaces/family.repository.interface";

const familySelect = {
  id: true,
  personChangeName: true,
  address: true,
  totalFamilyIncome: true,
  membersNumber: true,
} as const;

type FamilyRaw = {
  id: number;
  personChangeName: string;
  address: string | null;
  totalFamilyIncome: unknown; // é Decimal no Prisma
  membersNumber: number | null;
};

function toFamily(raw: FamilyRaw): Family {
  return {
    id: raw.id,
    responsibleName: raw.personChangeName,
    address: raw.address,
    totalFamilyIncome:
      raw.totalFamilyIncome === null || raw.totalFamilyIncome === undefined
        ? null
        : Number(raw.totalFamilyIncome),
    memberCount: raw.membersNumber,
  };
}

export class FamilyRepository implements IFamilyRepository {
  async create(data: CreateFamilyInput): Promise<Family> {
    const raw = await prismaPostgres.family.create({
      data: {
        personChangeName: data.responsibleName,
        address: data.address,
        totalFamilyIncome: data.totalFamilyIncome,
        membersNumber: data.memberCount,
      },
      select: familySelect,
    });
    return toFamily(raw);
  }

  async findById(id: number): Promise<Family | null> {
    const raw = await prismaPostgres.family.findUnique({ where: { id }, select: familySelect });
    return raw ? toFamily(raw) : null;
  }

  async findAll(): Promise<Family[]> {
    const raw = await prismaPostgres.family.findMany({ select: familySelect });
    return raw.map(toFamily);
  }

  async update(id: number, data: UpdateFamilyInput): Promise<Family> {
    const raw = await prismaPostgres.family.update({
      where: { id },
      data: {
        personChangeName: data.responsibleName,
        address: data.address,
        totalFamilyIncome: data.totalFamilyIncome,
        membersNumber: data.memberCount,
      },
      select: familySelect,
    });
    return toFamily(raw);
  }

  async delete(id: number): Promise<void> {
    await prismaPostgres.family.delete({ where: { id } });
  }
}
