import type {
    IDependentRepository,
    CreateDependentInput,
    UpdateDependentInput,
    Dependent,
} from "@/repositories/interfaces/dependent.repository.interface";
import type { IFamilyRepository } from "@/repositories/interfaces/family.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import { canDeleteRecord } from "@/business-rules/acess-control.rules";
import { validateDependentFields } from "@/business-rules/dependent.rules";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Result, type Actor } from "@/services/result";

export class DependentService {
    constructor(
        private readonly dependentRepo: IDependentRepository,
        private readonly familyRepo: IFamilyRepository,
        private readonly recipientRepo: IRecipientRepository,
        private readonly auditRepo: IAuditLogRepository
    ) {}

    async create(actor: Actor, data: CreateDependentInput): Promise<Result<Dependent>> {
        const check = validateDependentFields(data);
        if (!check.valid) return fail("VALIDATION", check.reason);
        if (!(await this.familyRepo.findById(data.familyId))) {
            return fail("NOT_FOUND", "Família não encontrada.");
        }

        // RN14: o dependente fica ligado ao responsável titular da família.
        if (!(await this.recipientRepo.existsByFamily(data.familyId))) {
            return fail("CONFLICT", "A família precisa ter um responsável titular cadastrado antes de incluir dependentes.");
        }

        const created = await this.dependentRepo.create(data);
        await auditSafely(this.auditRepo, actor, "CRIAR_DEPENDENTE", "dependent", created.id);
        return ok(created);
    }

    async getById(id: number): Promise<Result<Dependent>> {
        const dependent = await this.dependentRepo.findById(id);
        if (!dependent) return fail("NOT_FOUND", "Dependente não encontrado.");
        return ok(dependent);
    }

    async listByFamily(familyId: number): Promise<Result<Dependent[]>> {
        if (!(await this.familyRepo.findById(familyId))) return fail("NOT_FOUND", "Família não encontrada.");
        return ok(await this.dependentRepo.findByFamily(familyId));
    }

    async update(actor: Actor, id: number, data: UpdateDependentInput): Promise<Result<Dependent>> {
        const check = validateDependentFields(data);
        if (!check.valid) return fail("VALIDATION", check.reason);
        if (!(await this.dependentRepo.findById(id))) return fail("NOT_FOUND", "Dependente não encontrado.");

        const updated = await this.dependentRepo.update(id, data);
        await auditSafely(this.auditRepo, actor, "ATUALIZAR_DEPENDENTE", "dependent", id);
        return ok(updated);
    }

    async delete(actor: Actor, id: number): Promise<Result<{ id: number }>> {
        if (!canDeleteRecord(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem excluir dependentes.");
        }
        if (!(await this.dependentRepo.findById(id))) return fail("NOT_FOUND", "Dependente não encontrado.");

        await this.dependentRepo.delete(id);
        await auditSafely(this.auditRepo, actor, "EXCLUIR_DEPENDENTE", "dependent", id);
        return ok({ id });
    }
}