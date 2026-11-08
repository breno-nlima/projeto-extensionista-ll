export type UserType = "BENEFICIARIO" | "AGENTE"; // ADMIN pendente: ainda falta no schema.prisma (ver observação no chat)

export interface CreateUserInput {
  name: string;
  cpf?: string | null;
  birthDate?: Date;
  phone?: string;
  email?: string;
  address?: string;
  userType: UserType;
}

export interface UpdateUserInput {
  name?: string;
  birthDate?: Date;
  phone?: string;
  email?: string;
  address?: string;
}

export interface User {
  id: number;
  name: string;
  cpf: string | null;
  birthDate: Date | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  userType: UserType;
  registrationDate: Date;
}

export interface IUserRepository {
  create(data: CreateUserInput): Promise<User>;
  findById(id: number): Promise<User | null>;
  findByCpf(cpf: string): Promise<User | null>;
  findAll(): Promise<User[]>;
  update(id: number, data: UpdateUserInput): Promise<User>;
  delete(id: number): Promise<void>;
}
