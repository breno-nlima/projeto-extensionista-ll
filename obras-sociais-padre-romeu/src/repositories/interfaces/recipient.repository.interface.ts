import type { PersonIdentity } from "@/business-rules/duplicate.rules";

export type VulnerabilityRisk = "BAIXO" | "MEDIO" | "ALTO";

export interface CreateRecipientInput {
  name: string;
  cpf?: string;
  birthDate?: Date;
  phone?: string;
  email?: string;
  address?: string;
  familyId: number;
  vulnerabilityStatus?: string;
  vulnerabilityRisk?: VulnerabilityRisk;
  individualIncome?: number;
  notes?: string;
}

export interface UpdateRecipientInput {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  familyId?: number;
  vulnerabilityStatus?: string;
  vulnerabilityRisk?: VulnerabilityRisk;
  individualIncome?: number;
  notes?: string;
}

export interface Recipient {
  userId: number;
  familyId: number;
  vulnerabilityStatus: string | null;
  vulnerabilityRisk: VulnerabilityRisk | null;
  individualIncome: number | null;
  notes: string | null;
  whatsappConsentAt: Date | null; // RN18
  user: {
    name: string;
    cpf: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
  };
}

// RN02 — resumo público (nome/CPF/endereço), sem dado sensível.
// A decisão de QUANDO usar este em vez de "Recipient" é do service, não do repository.
export interface RecipientSummary {
  userId: number;
  name: string;
  cpf: string | null;
  address: string | null;
   whatsappConsentAt: Date | null; 
}

export interface IRecipientRepository {
  create(data: CreateRecipientInput): Promise<Recipient>;
  findById(userId: number): Promise<Recipient | null>;
  findAll(): Promise<Recipient[]>;
  findSummaryById(userId: number): Promise<RecipientSummary | null>;
  findSummaryAll(): Promise<RecipientSummary[]>;
  update(userId: number, data: UpdateRecipientInput): Promise<Recipient>;
  delete(userId: number): Promise<void>;

  existsByFamily(familyId: number): Promise<boolean>;
  findRisksByIds(userIds: number[]): Promise<{ userId: number; vulnerabilityRisk: VulnerabilityRisk | null }[]>;
  findIdentitiesByBirthDate(birthDate: Date): Promise<PersonIdentity[]>;
  // RN18: data do consentimento de WhatsApp (null = sem consentimento / revogado).
  setWhatsappConsent(userId: number, at: Date | null): Promise<void>;
}