export interface CreatePastoralInput {
  name: string;
  description?: string;
  areaOfWork?: string;
  coordinatorId: number;
}

export interface UpdatePastoralInput {
  name?: string;
  description?: string;
  areaOfWork?: string;
  coordinatorId?: number;
}

export interface Pastoral {
  id: number;
  name: string;
  description: string | null;
  areaOfWork: string | null;
  coordinatorId: number;
  coordinator: { user: { name: string } };
}

export interface IPastoralRepository {
  create(data: CreatePastoralInput): Promise<Pastoral>;
  findById(id: number): Promise<Pastoral | null>;
  findAll(): Promise<Pastoral[]>;
  update(id: number, data: UpdatePastoralInput): Promise<Pastoral>;
  delete(id: number): Promise<void>;
}
