import type {
    IEligibilityReviewRepository,
    EligibilityReview,
} from "@/repositories/interfaces/eligibility-review.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import {
    validateReview,
    nextReviewDueDate,
    isReviewOverdue,
    REVIEW_INTERVAL_MONTHS,
    type EligibilityResult,
} from "@/business-rules/eligibility-review.rules";
import { ok, fail, type Result, type Actor } from "@/services/result";

export type RegisterReviewInput = {
    recipientId: number;
    reviewedAt: Date;
    homeVisit: boolean;
    result: EligibilityResult;
    observations?: string;
};

export type OverdueReview = {
    recipientId: number;
    name: string;
    lastReviewedAt: Date | null;
    dueDate: Date;
};

export class EligibilityReviewService {
    constructor(
        private readonly reviewRepo: IEligibilityReviewRepository,
        private readonly recipientRepo: IRecipientRepository,
        private readonly auditRepo: IAuditLogRepository, // Mongo, fora de transação
        private readonly now: () => Date = () => new Date()
    ) {}

    private async audit(actor: Actor, acao: string, entidadeIdAfetado: number): Promise<void> {
        try {
            await this.auditRepo.register({
                usuarioId: actor.userId,
                acao,
                entidadeAfetada: "eligibility_review",
                entidadeIdAfetado,
            });
        } catch (error) {
            console.error(`Falha ao registrar auditoria (${acao}, revisão ${entidadeIdAfetado})`, error);
        }
    }

    // RN15 — registra uma revisão de elegibilidade (com ou sem visita domiciliar).
    async register(actor: Actor, input: RegisterReviewInput): Promise<Result<EligibilityReview>> {
        const invalid = validateReview(input, this.now());
        if (invalid) return fail("VALIDATION", invalid);

        const recipient = await this.recipientRepo.findSummaryById(input.recipientId);
        if (!recipient) return fail("NOT_FOUND", "Beneficiário não encontrado.");

        const review = await this.reviewRepo.create({
            recipientId: input.recipientId,
            reviewerId: actor.userId,
            reviewedAt: input.reviewedAt,
            homeVisit: input.homeVisit,
            result: input.result,
            observations: input.observations?.trim() || undefined,
        });

        await this.audit(actor, "REGISTRAR_REVISAO", review.id);
        return ok(review);
    }

    // Histórico de revisões. As observações só aparecem para coordenador e equipe médica.
    async listByRecipient(actor: Actor, recipientId: number): Promise<Result<EligibilityReview[]>> {
        const recipient = await this.recipientRepo.findSummaryById(recipientId);
        if (!recipient) return fail("NOT_FOUND", "Beneficiário não encontrado.");

        const reviews = await this.reviewRepo.findByRecipient(recipientId);
        if (actor.accessLevel === "AGENTE") {
            return ok(reviews.map((r) => ({ ...r, observations: null })));
        }
        return ok(reviews);
    }

    // RN15 — beneficiários com revisão vencida (12 meses), os mais atrasados primeiro.
    async listOverdue(): Promise<Result<OverdueReview[]>> {
        const now = this.now();
        const cutoff = new Date(now);
        cutoff.setUTCMonth(cutoff.getUTCMonth() - REVIEW_INTERVAL_MONTHS);

        const candidates = await this.reviewRepo.findReviewCandidates(cutoff);

        const overdue = candidates
            .map((c) => ({
                recipientId: c.recipientId,
                name: c.name,
                lastReviewedAt: c.lastReviewedAt,
                dueDate: nextReviewDueDate(c.lastReviewedAt, c.registrationDate),
            }))
            .filter((c) => isReviewOverdue(c.dueDate, now))
            .sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

        return ok(overdue);
    }
}