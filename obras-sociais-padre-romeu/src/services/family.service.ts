import type {
    IFamilyRepository,
    CreateFamilyInput,
    UpdateFamilyInput,
    Family,
} from "@/repositories/interfaces/family.repository.interface";
import type { IDependentRepository } from "@/repositories/interfaces/dependent.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import { canDeleteRecord, canViewFamilyIncome } from "@/business-rules/acess-control.rules";
import { validateFamilyFields } from "@/business-rules/family.rules";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Result, type Actor } from "@/services/result";

export type FamilySummary = Omit<Family, "totalFamilyIncome">;

export type FamilyView =
    | { visibility: "FULL"; data: Family }
    | { visibility: "SUMMARY"; data: FamilySummary };

function toSummary(family: Family): FamilySummary {
    return {
        id: family.id,
        responsibleName: family.responsibleName,
        address: family.address,
        memberCount: family.memberCount,
    };
}

function toView(actor: Actor, family: Family): FamilyView {
    return canViewFamilyIncome(actor.accessLevel)
        ? { visibility: "FULL", data: family }
        : { visibility: "SUMMARY", data: toSummary(family) };
}

export class FamilyService {
    constructor(
        private readonly familyRepo: IFamilyRepository,
        private readonly dependentRepo: IDependentRepository,
        private readonly recipientRepo: IRecipientRepository,
        private readonly auditRepo: IAuditLogRepository
    ) {}

    async create(actor: Actor, data: CreateFamilyInput): Promise<Result<{ id: number }>> {
        const check = validateFamilyFields(data);
        if (!check.valid) return fail("VALIDATION", check.reason);

        const created = await this.familyRepo.create(data);
        await auditSafely(this.auditRepo, actor, "CRIAR_FAMILIA", "family", created.id);
        return ok({ id: created.id });
    }

    async getById(actor: Actor, id: number): Promise<Result<FamilyView>> {
        const family = await this.familyRepo.findById(id);
        if (!family) return fail("NOT_FOUND", "Família não encontrada.");
        return ok(toView(actor, family));
    }

    async list(actor: Actor): Promise<Result<FamilyView[]>> {
        const all = await this.familyRepo.findAll();
        return ok(all.map((family) => toView(actor, family)));
    }

    async update(actor: Actor, id: number, data: UpdateFamilyInput): Promise<Result<{ id: number }>> {
        const check = validateFamilyFields(data);
        if (!check.valid) return fail("VALIDATION", check.reason);
        if (!(await this.familyRepo.findById(id))) return fail("NOT_FOUND", "Família não encontrada.");

        await this.familyRepo.update(id, data);
        await auditSafely(this.auditRepo, actor, "ATUALIZAR_FAMILIA", "family", id);
        return ok({ id });
    }

    async delete(actor: Actor, id: number): Promise<Result<{ id: number }>> {
        if (!canDeleteRecord(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem excluir famílias.");
        }
        if (!(await this.familyRepo.findById(id))) return fail("NOT_FOUND", "Família não encontrada.");

        const [dependents, hasRecipient] = await Promise.all([
            this.dependentRepo.findByFamily(id),
            this.recipientRepo.existsByFamily(id),
        ]);
        if (dependents.length > 0 || hasRecipient) {
            return fail("CONFLICT", "Não é possível excluir uma família com beneficiário ou dependentes vinculados.");
        }

        await this.familyRepo.delete(id);
        await auditSafely(this.auditRepo, actor, "EXCLUIR_FAMILIA", "family", id);
        return ok({ id });
    }
}