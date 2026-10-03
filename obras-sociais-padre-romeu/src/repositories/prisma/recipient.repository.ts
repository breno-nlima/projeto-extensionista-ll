import { prismaPostgres } from "@/lib/prisma.postgres";
import type {
  IRecipientRepository,
  CreateRecipientInput,
  UpdateRecipientInput,
  Recipient,
  RecipientSummary,
  VulnerabilityRisk,
} from "@/repositories/interfaces/recipient.repository.interface";

const recipientSelect = {
  userId: true,
  familyId: true,
  vulnerabilityStatus: true,
  vulnerabilityRisk: true,
  individualIncome: true,
  observations: true,
  user: { select: { name: true, cpf: true, email: true, phone: true, address: true } },
} as const;

// RN02 — só os campos que a entrevista define como públicos
const recipientSummarySelect = {
  userId: true,
  user: { select: { name: true, cpf: true, address: true } },
} as const;

type RecipientRaw = {
  userId: number;
  familyId: number;
  vulnerabilityStatus: string | null;
  vulnerabilityRisk: VulnerabilityRisk | null;
  individualIncome: unknown; // é Decimal no Prisma
  observations: string | null;
  user: { name: string; cpf: string; email: string | null; phone: string | null; address: string | null };
};

type RecipientSummaryRaw = {
  userId: number;
  user: { name: string; cpf: string; address: string | null };
};

function toRecipient(raw: RecipientRaw): Recipient {
  return {
    userId: raw.userId,
    familyId: raw.familyId,
    vulnerabilityStatus: raw.vulnerabilityStatus,
    vulnerabilityRisk: raw.vulnerabilityRisk,
    individualIncome:
      raw.individualIncome === null || raw.individualIncome === undefined
        ? null
        : Number(raw.individualIncome),
    notes: raw.observations,
    user: raw.user,
  };
}

function toRecipientSummary(raw: RecipientSummaryRaw): RecipientSummary {
  return {
    userId: raw.userId,
    name: raw.user.name,
    cpf: raw.user.cpf,
    address: raw.user.address,
  };
}

export class RecipientRepository implements IRecipientRepository {
  async create(data: CreateRecipientInput): Promise<Recipient> {
    const created = await prismaPostgres.user.create({
      data: {
        name: data.name,
        cpf: data.cpf,
        birthDate: data.birthDate,
        phone: data.phone,
        email: data.email,
        address: data.address,
        userType: "BENEFICIARIO",
        recipient: {
          create: {
            familyId: data.familyId,
            vulnerabilityStatus: data.vulnerabilityStatus,
            vulnerabilityRisk: data.vulnerabilityRisk,
            individualIncome: data.individualIncome,
            observations: data.notes,
          },
        },
      },
      select: { recipient: { select: recipientSelect } },
    });
    return toRecipient(created.recipient!);
  }

  async findById(userId: number): Promise<Recipient | null> {
    const raw = await prismaPostgres.recipient.findUnique({ where: { userId }, select: recipientSelect });
    return raw ? toRecipient(raw) : null;
  }

  async findAll(): Promise<Recipient[]> {
    const raw = await prismaPostgres.recipient.findMany({ select: recipientSelect });
    return raw.map(toRecipient);
  }

  async findSummaryById(userId: number): Promise<RecipientSummary | null> {
    const raw = await prismaPostgres.recipient.findUnique({
      where: { userId },
      select: recipientSummarySelect,
    });
    return raw ? toRecipientSummary(raw) : null;
  }

  async findSummaryAll(): Promise<RecipientSummary[]> {
    const raw = await prismaPostgres.recipient.findMany({ select: recipientSummarySelect });
    return raw.map(toRecipientSummary);
  }

  async update(userId: number, data: UpdateRecipientInput): Promise<Recipient> {
    await prismaPostgres.$transaction([
      prismaPostgres.recipient.update({
        where: { userId },
        data: {
          familyId: data.familyId,
          vulnerabilityStatus: data.vulnerabilityStatus,
          vulnerabilityRisk: data.vulnerabilityRisk,
          individualIncome: data.individualIncome,
          observations: data.notes,
        },
      }),
      prismaPostgres.user.update({
        where: { id: userId },
        data: { name: data.name, phone: data.phone, email: data.email, address: data.address },
      }),
    ]);

    const raw = await prismaPostgres.recipient.findUniqueOrThrow({
      where: { userId },
      select: recipientSelect,
    });
    return toRecipient(raw);
  }

  async delete(userId: number): Promise<void> {
    await prismaPostgres.user.delete({ where: { id: userId } });
  }
}