export interface CreateFamilyInput {
  responsibleName: string;
  address?: string;
  totalFamilyIncome?: number;
  memberCount?: number;
}

export interface UpdateFamilyInput {
  responsibleName?: string;
  address?: string;
  totalFamilyIncome?: number;
  memberCount?: number;
}

export interface Family {
  id: number;
  responsibleName: string;
  address: string | null;
  totalFamilyIncome: number | null;
  memberCount: number | null;
}

export interface IFamilyRepository {
  create(data: CreateFamilyInput): Promise<Family>;
  findById(id: number): Promise<Family | null>;
  findAll(): Promise<Family[]>;
  update(id: number, data: UpdateFamilyInput): Promise<Family>;
  delete(id: number): Promise<void>;
}
