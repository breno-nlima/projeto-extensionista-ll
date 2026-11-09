import type {
    IReferralRepository,
    Referral,
} from "@/repositories/interfaces/referral.repository.interface";
import type { IPastoralRepository } from "@/repositories/interfaces/pastoral.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import { validateReferral, canCancelReferral } from "@/business-rules/referral.rules";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Result, type Actor } from "@/services/result";

export type RegisterReferralInput = {
    recipientId: number;
    fromPastoralId: number;
    toPastoralId: number;
    reason?: string;
};

// O motivo pode ter dado sensível: agente comum não vê (coordenador e equipe médica veem).
function hideReasonForAgent(actor: Actor, referrals: Referral[]): Referral[] {
    return actor.accessLevel === "AGENTE" ? referrals.map((r) => ({ ...r, reason: null })) : referrals;
}

export class ReferralService {
    constructor(
        private readonly referralRepo: IReferralRepository,
        private readonly pastoralRepo: IPastoralRepository,
        private readonly recipientRepo: IRecipientRepository,
        private readonly auditRepo: IAuditLogRepository, // Mongo, fora de transação
        private readonly now: () => Date = () => new Date()
    ) {}

    // RN07 — registra o encaminhamento de um beneficiário entre pastorais.
    async create(actor: Actor, input: RegisterReferralInput): Promise<Result<Referral>> {
        const invalid = validateReferral(input);
        if (invalid) return fail("VALIDATION", invalid);

        if (!(await this.pastoralRepo.findById(input.fromPastoralId))) {
            return fail("NOT_FOUND", "Pastoral de origem não encontrada.");
        }
        if (!(await this.pastoralRepo.findById(input.toPastoralId))) {
            return fail("NOT_FOUND", "Pastoral de destino não encontrada.");
        }
        if (!(await this.recipientRepo.findSummaryById(input.recipientId))) {
            return fail("NOT_FOUND", "Beneficiário não encontrado.");
        }

        if (await this.referralRepo.existsPending(input.recipientId, input.toPastoralId)) {
            return fail("CONFLICT", "Já existe um encaminhamento pendente deste beneficiário para essa pastoral.");
        }

        const created = await this.referralRepo.create({
            recipientId: input.recipientId,
            fromPastoralId: input.fromPastoralId,
            toPastoralId: input.toPastoralId,
            referredById: actor.userId,
            reason: input.reason?.trim() || undefined,
        });

        await auditSafely(this.auditRepo, actor, "CRIAR_ENCAMINHAMENTO", "referral", created.id);
        return ok(hideReasonForAgent(actor, [created])[0]);
    }

    async cancel(actor: Actor, referralId: number): Promise<Result<Referral>> {
        const referral = await this.referralRepo.findById(referralId);
        if (!referral) return fail("NOT_FOUND", "Encaminhamento não encontrado.");

        if (referral.status !== "PENDENTE") {
            return fail("CONFLICT", "Só encaminhamentos pendentes podem ser cancelados.");
        }
        if (!canCancelReferral(actor, referral)) {
            return fail("FORBIDDEN", "Apenas quem criou o encaminhamento ou um coordenador pode cancelá-lo.");
        }

        const done = await this.referralRepo.cancel(referralId, this.now());
        if (!done) return fail("CONFLICT", "O encaminhamento foi alterado por outra pessoa. Atualize e tente de novo.");

        const updated = await this.referralRepo.findById(referralId);
        if (!updated) return fail("NOT_FOUND", "Encaminhamento não encontrado.");

        await auditSafely(this.auditRepo, actor, "CANCELAR_ENCAMINHAMENTO", "referral", referralId);
        return ok(hideReasonForAgent(actor, [updated])[0]);
    }

    async listByRecipient(actor: Actor, recipientId: number): Promise<Result<Referral[]>> {
        if (!(await this.recipientRepo.findSummaryById(recipientId))) {
            return fail("NOT_FOUND", "Beneficiário não encontrado.");
        }
        return ok(hideReasonForAgent(actor, await this.referralRepo.findByRecipient(recipientId)));
    }

    // Fila de quem a pastoral de destino deve receber.
    async listPendingForPastoral(actor: Actor, pastoralId: number): Promise<Result<Referral[]>> {
        if (!(await this.pastoralRepo.findById(pastoralId))) {
            return fail("NOT_FOUND", "Pastoral não encontrada.");
        }
        return ok(hideReasonForAgent(actor, await this.referralRepo.findPendingByDestination(pastoralId)));
    }
}