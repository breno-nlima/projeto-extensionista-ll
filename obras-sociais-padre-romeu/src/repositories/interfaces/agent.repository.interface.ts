export type AgentAccessLevel = "AGENTE" | "COORDENADOR" | "EQUIPE_MEDICA";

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
  accessLevel?: AgentAccessLevel; // default AGENTE se não informado
}

export interface UpdateAgentInput {
  name?: string;
  phone?: string;
  email?: string;
  address?: string;
  role?: string;
  joinDate?: Date;
  areaOfWork?: string;
  accessLevel?: AgentAccessLevel;
}

export interface Agent {
  userId: number;
  role: string | null;
  joinDate: Date | null;
  areaOfWork: string | null;
  accessLevel: AgentAccessLevel;
  user: {
    name: string;
    cpf: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
  };
}

export interface IAgentRepository {
  create(data: CreateAgentInput): Promise<Agent>;
  findById(userId: number): Promise<Agent | null>;
  findAll(): Promise<Agent[]>;
  update(userId: number, data: UpdateAgentInput): Promise<Agent>;
  delete(userId: number): Promise<void>;
}