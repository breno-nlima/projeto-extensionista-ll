import { prismaPostgres } from "@/lib/prisma.postgres";
import type { DbClient } from "@/lib/db-client";
import type {
  IRecipientRepository,
  CreateRecipientInput,
  UpdateRecipientInput,
  Recipient,
  RecipientSummary,
  VulnerabilityRisk,
} from "@/repositories/interfaces/recipient.repository.interface";
import type { PersonIdentity } from "@/business-rules/duplicate.rules";

const recipientSelect = {
  userId: true,
  familyId: true,
  vulnerabilityStatus: true,
  vulnerabilityRisk: true,
  individualIncome: true,
  observations: true,
  whatsappConsentAt: true,
  user: { select: { name: true, cpf: true, email: true, phone: true, address: true } },
} as const;

// RN02 — só os campos que a entrevista define como públicos
const recipientSummarySelect = {
  userId: true,
  whatsappConsentAt: true,
  user: { select: { name: true, cpf: true, address: true } },
} as const;

type RecipientRaw = {
  userId: number;
  familyId: number;
  vulnerabilityStatus: string | null;
  vulnerabilityRisk: VulnerabilityRisk | null;
  individualIncome: unknown; // é Decimal no Prisma
  observations: string | null;
  whatsappConsentAt: Date | null;
  user: { name: string; cpf: string | null; email: string | null; phone: string | null; address: string | null };
};

type RecipientSummaryRaw = {
  userId: number;
  whatsappConsentAt: Date | null;
  user: { name: string; cpf: string | null; address: string | null };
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
    whatsappConsentAt: raw.whatsappConsentAt,
    user: raw.user,
  };
}

function toRecipientSummary(raw: RecipientSummaryRaw): RecipientSummary {
  return {
    userId: raw.userId,
    name: raw.user.name,
    cpf: raw.user.cpf,
    address: raw.user.address,
    whatsappConsentAt: raw.whatsappConsentAt,
  };
}

export class RecipientRepository implements IRecipientRepository {
  constructor(private readonly db: DbClient = prismaPostgres) {}

  async create(data: CreateRecipientInput): Promise<Recipient> {
    const created = await this.db.user.create({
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
    const raw = await this.db.recipient.findUnique({ where: { userId }, select: recipientSelect });
    return raw ? toRecipient(raw) : null;
  }

  async findAll(): Promise<Recipient[]> {
    const raw = await this.db.recipient.findMany({ select: recipientSelect });
    return raw.map(toRecipient);
  }

  async findSummaryById(userId: number): Promise<RecipientSummary | null> {
    const raw = await this.db.recipient.findUnique({
      where: { userId },
      select: recipientSummarySelect,
    });
    return raw ? toRecipientSummary(raw) : null;
  }

  async findSummaryAll(): Promise<RecipientSummary[]> {
    const raw = await this.db.recipient.findMany({ select: recipientSummarySelect });
    return raw.map(toRecipientSummary);
  }

  async existsByFamily(familyId: number): Promise<boolean> {
    return (await this.db.recipient.count({ where: { familyId } })) > 0;
  }

  async update(userId: number, data: UpdateRecipientInput): Promise<Recipient> {
    const raw = await this.db.recipient.update({
      where: { userId },
      data: {
        family: data.familyId !== undefined ? { connect: { id: data.familyId } } : undefined,
        vulnerabilityStatus: data.vulnerabilityStatus,
        vulnerabilityRisk: data.vulnerabilityRisk,
        individualIncome: data.individualIncome,
        observations: data.notes,
        user: {
          update: { name: data.name, phone: data.phone, email: data.email, address: data.address },
        },
      },
      select: recipientSelect,
    });
    return toRecipient(raw);
  }

  // RN12
  async findIdentitiesByBirthDate(birthDate: Date): Promise<PersonIdentity[]> {
    const raw = await this.db.recipient.findMany({
      where: { user: { birthDate } },
      select: { userId: true, user: { select: { name: true, birthDate: true } } },
    });
    return raw.map((r) => ({ id: r.userId, name: r.user.name, birthDate: r.user.birthDate }));
  }

  // RN18
  async setWhatsappConsent(userId: number, at: Date | null): Promise<void> {
    await this.db.recipient.update({ where: { userId }, data: { whatsappConsentAt: at } });
  }

  async findRisksByIds(
    userIds: number[]
  ): Promise<{ userId: number; vulnerabilityRisk: VulnerabilityRisk | null }[]> {
    return this.db.recipient.findMany({
      where: { userId: { in: userIds } },
      select: { userId: true, vulnerabilityRisk: true },
    });
  }

  async delete(userId: number): Promise<void> {
    await this.db.recipient.delete({ where: { userId } });
    await this.db.user.delete({ where: { id: userId } });
  }
}