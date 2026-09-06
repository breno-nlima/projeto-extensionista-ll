export interface CreateAgentInput {
  name: string;
  cpf: string;
  birthDate?: Date;
  phone?: string;
  email?: string;
  address?: string;
  role?: string;
  joinDate?: Date;
  areaOfWork?: string;
}

export interface UpdateAgentInput {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  role?: string;
  joinDate?: Date;
  areaOfWork?: string;
}

export interface Agent {
  userId: number;
  role: string | null;
  joinDate: Date | null;
  areaOfWork: string | null;
  user: {
    name: string;
    cpf: string;
    email: string | null;
    phone: string | null;
  };
}

export interface IAgentRepository {
  create(data: CreateAgentInput): Promise<Agent>;
  findById(userId: number): Promise<Agent | null>;
  findAll(): Promise<Agent[]>;
  update(userId: number, data: UpdateAgentInput): Promise<Agent>;
  delete(userId: number): Promise<void>;
}
