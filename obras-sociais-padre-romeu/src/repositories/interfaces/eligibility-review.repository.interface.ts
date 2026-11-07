import type { EligibilityResult } from "@/business-rules/eligibility-review.rules";

export interface EligibilityReview {
    id: number;
    recipientId: number;
    reviewerId: number | null;
    reviewedAt: Date;
    homeVisit: boolean;
    result: EligibilityResult;
    observations: string | null;
}

export interface CreateEligibilityReviewInput {
    recipientId: number;
    reviewerId: number;
    reviewedAt: Date;
    homeVisit: boolean;
    result: EligibilityResult;
    observations?: string;
}

// Candidato à lista de vencidas: beneficiário + data da última revisão (se houver).
export interface ReviewCandidate {
    recipientId: number;
    name: string;
    registrationDate: Date;
    lastReviewedAt: Date | null;
}

export interface IEligibilityReviewRepository {
    create(data: CreateEligibilityReviewInput): Promise<EligibilityReview>;
    findByRecipient(recipientId: number): Promise<EligibilityReview[]>; // mais recente primeiro
    // Beneficiários sem revisão a partir de `cutoff` (= hoje - 12 meses).
    // O filtro final de "vencida" é feito pela regra pura no service.
    findReviewCandidates(cutoff: Date): Promise<ReviewCandidate[]>;
}