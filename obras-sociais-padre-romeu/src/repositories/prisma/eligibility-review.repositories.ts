import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
    IEligibilityReviewRepository,
    CreateEligibilityReviewInput,
    EligibilityReview,
    ReviewCandidate,
} from "@/repositories/interfaces/eligibility-review.repository.interface";
import type { EligibilityResult } from "@/business-rules/eligibility-review.rules";

const reviewSelect = {
    id: true,
    recipientId: true,
    reviewerId: true,
    reviewedAt: true,
    homeVisit: true,
    result: true,
    observations: true,
} as const;

type ReviewRaw = {
    id: number;
    recipientId: number;
    reviewerId: number | null;
    reviewedAt: Date;
    homeVisit: boolean;
    result: EligibilityResult;
    observations: string | null;
};

function toReview(raw: ReviewRaw): EligibilityReview {
    return { ...raw };
}

export class EligibilityReviewRepository implements IEligibilityReviewRepository {
    constructor(private readonly db: DbClient = prismaPostgres) {}

    async create(data: CreateEligibilityReviewInput): Promise<EligibilityReview> {
        const raw = await this.db.eligibilityReview.create({
        data: {
            recipientId: data.recipientId,
            reviewerId: data.reviewerId,
            reviewedAt: data.reviewedAt,
            homeVisit: data.homeVisit,
            result: data.result,
            observations: data.observations,
        },
        select: reviewSelect,
        });
        return toReview(raw);
    }

    async findByRecipient(recipientId: number): Promise<EligibilityReview[]> {
        const raw = await this.db.eligibilityReview.findMany({
        where: { recipientId },
        orderBy: [{ reviewedAt: "desc" }, { id: "desc" }],
        select: reviewSelect,
        });
        return raw.map(toReview);
    }

    async findReviewCandidates(cutoff: Date): Promise<ReviewCandidate[]> {
        const raw = await this.db.recipient.findMany({
        where: {
            user: { registrationDate: { lt: cutoff } },
            eligibilityReviews: { none: { reviewedAt: { gte: cutoff } } },
        },
        select: {
            userId: true,
            user: { select: { name: true, registrationDate: true } },
            eligibilityReviews: {
            select: { reviewedAt: true },
            orderBy: { reviewedAt: "desc" },
            take: 1,
            },
        },
        });
        return raw.map((r) => ({
        recipientId: r.userId,
        name: r.user.name,
        registrationDate: r.user.registrationDate,
        lastReviewedAt: r.eligibilityReviews[0]?.reviewedAt ?? null,
        }));
    }
}