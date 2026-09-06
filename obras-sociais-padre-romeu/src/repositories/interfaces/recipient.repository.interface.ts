export interface CreateRecipientInput {
  name: string;
  cpf: string;
  birthDate?: Date;
  phone?: string;
  email?: string;
  address?: string;
  familyId: number;
  vulnerabilityStatus?: string;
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
  individualIncome?: number;
  notes?: string;
}

export interface Recipient {
  userId: number;
  familyId: number;
  vulnerabilityStatus: string | null;
  individualIncome: number | null;
  notes: string | null;
  user: {
    name: string;
    cpf: string;
    email: string | null;
    phone: string | null;
  };
}

export interface IRecipientRepository {
  create(data: CreateRecipientInput): Promise<Recipient>;
  findById(userId: number): Promise<Recipient | null>;
  findAll(): Promise<Recipient[]>;
  update(userId: number, data: UpdateRecipientInput): Promise<Recipient>;
  delete(userId: number): Promise<void>;
}
