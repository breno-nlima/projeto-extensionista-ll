export interface CreateDependentInput {
  familyId: number;
  name: string;
  birthDate?: Date;
  relationship?: string;
  notes?: string;
}

export interface UpdateDependentInput {
  name?: string;
  birthDate?: Date;
  relationship?: string;
  notes?: string;
}

export interface Dependent {
  id: number;
  familyId: number;
  name: string;
  birthDate: Date | null;
  relationship: string | null;
  notes: string | null;
}

export interface IDependentRepository {
  create(data: CreateDependentInput): Promise<Dependent>;
  findById(id: number): Promise<Dependent | null>;
  findByFamily(familyId: number): Promise<Dependent[]>;
  update(id: number, data: UpdateDependentInput): Promise<Dependent>;
  delete(id: number): Promise<void>;
}
