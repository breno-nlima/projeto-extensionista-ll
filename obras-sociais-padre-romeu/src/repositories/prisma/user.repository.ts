import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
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
  constructor(private readonly db: DbClient = prismaPostgres) {}
  async create(data: CreateUserInput): Promise<User> {
    return this.db.user.create({ data, select: userSelect });
  }

  async findById(id: number): Promise<User | null> {
    return this.db.user.findUnique({ where: { id }, select: userSelect });
  }

  async findByCpf(cpf: string): Promise<User | null> {
    return this.db.user.findUnique({ where: { cpf }, select: userSelect });
  }

  async findAll(): Promise<User[]> {
    return this.db.user.findMany({ orderBy: { name: "asc" }, select: userSelect });
  }

  async update(id: number, data: UpdateUserInput): Promise<User> {
    return this.db.user.update({ where: { id }, data, select: userSelect });
  }

  async delete(id: number): Promise<void> {
    await this.db.user.delete({ where: { id } });
  }
}
