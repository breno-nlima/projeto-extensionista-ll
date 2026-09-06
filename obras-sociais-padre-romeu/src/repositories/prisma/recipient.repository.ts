import { prismaPostgres } from "@/lib/prisma.postgres";
import type {
  IRecipientRepository,
  CreateRecipientInput,
  UpdateRecipientInput,
  Recipient,
} from "@/repositories/interfaces/recipient.repository.interface";

const recipientSelect = {
  userId: true,
  familyId: true,
  vulnerabilityStatus: true,
  individualIncome: true,
  observations: true,
  user: { select: { name: true, cpf: true, email: true, phone: true } },
} as const;

// Tipo escrito à mão (sem importar o client gerado do Prisma).
// ⚠️ Se mudar um campo no schema.prisma (nome, nullability, novo campo), atualize aqui também.
type RecipientRaw = {
  userId: number;
  familyId: number;
  vulnerabilityStatus: string | null;
  individualIncome: unknown; // é Decimal no Prisma — nunca tipar como number direto
  observations: string | null;
  user: { name: string; cpf: string; email: string | null; phone: string | null };
};

function toRecipient(raw: RecipientRaw): Recipient {
  return {
    userId: raw.userId,
    familyId: raw.familyId,
    vulnerabilityStatus: raw.vulnerabilityStatus,
    individualIncome:
      raw.individualIncome === null || raw.individualIncome === undefined
        ? null
        : Number(raw.individualIncome),
    notes: raw.observations,
    user: raw.user,
  };
}

export class RecipientRepository implements IRecipientRepository {
  async create(data: CreateRecipientInput): Promise<Recipient> {
    // Cria User + Recipient atomicamente (nested write)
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

  async update(userId: number, data: UpdateRecipientInput): Promise<Recipient> {
    // Escrita e leitura separadas (misturar "data" com relação aninhada + "select"
    // no mesmo update deu erro de tipagem instável nessa versão do Prisma)
    await prismaPostgres.$transaction([
      prismaPostgres.recipient.update({
        where: { userId },
        data: {
          familyId: data.familyId,
          vulnerabilityStatus: data.vulnerabilityStatus,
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
    // apagar o User já apaga o Recipient junto (relação 1:1 com cascade)
    await prismaPostgres.user.delete({ where: { id: userId } });
  }
}
