import { prismaPostgres } from "@/lib/prisma.postgres";
import type {
  IUserRepository,
  CreateUserInput,
  UpdateUserInput,
  User,
} from "@/repositories/interfaces/user.repository.interface";

const userSelect = {
  id: true,
  name: true,
  cpf: true,
  birthDate: true,
  phone: true,
  email: true,
  address: true,
  userType: true,
  registrationDate: true,
} as const;

export class UserRepository implements IUserRepository {
  async create(data: CreateUserInput): Promise<User> {
    return prismaPostgres.user.create({ data, select: userSelect });
  }

  async findById(id: number): Promise<User | null> {
    return prismaPostgres.user.findUnique({ where: { id }, select: userSelect });
  }

  async findByCpf(cpf: string): Promise<User | null> {
    return prismaPostgres.user.findUnique({ where: { cpf }, select: userSelect });
  }

  async findAll(): Promise<User[]> {
    return prismaPostgres.user.findMany({ orderBy: { name: "asc" }, select: userSelect });
  }

  async update(id: number, data: UpdateUserInput): Promise<User> {
    return prismaPostgres.user.update({ where: { id }, data, select: userSelect });
  }

  async delete(id: number): Promise<void> {
    await prismaPostgres.user.delete({ where: { id } });
  }
}
