import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
    IEnrollmentRepository,
    CreateEnrollmentInput,
    CreateJustificationInput,
    Enrollment,
    AbsenceJustification,
} from "@/repositories/interfaces/enrollment.repository.interface";
import type { EnrollmentStatus } from "@/business-rules/enrollment.rules";

const enrollmentSelect = {
    id: true,
    recipientId: true,
    pastoralId: true,
    status: true,
    queuePosition: true,
    cycleYear: true,
    enrolledAt: true,
    statusChangedAt: true,
} as const;

type EnrollmentRaw = {
    id: number;
    recipientId: number;
    pastoralId: number;
    status: EnrollmentStatus;
    queuePosition: number | null;
    cycleYear: number;
    enrolledAt: Date;
    statusChangedAt: Date;
};

const justificationSelect = {
    id: true,
    enrollmentId: true,
    month: true,
    reason: true,
    registeredById: true,
} as const;

export class EnrollmentRepository implements IEnrollmentRepository {
    constructor(private readonly db: DbClient = prismaPostgres) {}

    async create(data: CreateEnrollmentInput): Promise<Enrollment> {
        const raw: EnrollmentRaw = await this.db.recipientEnrollment.create({
        data: {
            recipientId: data.recipientId,
            pastoralId: data.pastoralId,
            status: data.status,
            queuePosition: data.queuePosition,
            cycleYear: data.cycleYear,
        },
        select: enrollmentSelect,
        });
        return raw;
    }

    async findById(id: number): Promise<Enrollment | null> {
        return this.db.recipientEnrollment.findUnique({ where: { id }, select: enrollmentSelect });
    }

    async findByRecipientAndPastoral(
        recipientId: number,
        pastoralId: number,
        cycleYear: number
    ): Promise<Enrollment | null> {
        return this.db.recipientEnrollment.findUnique({
        where: { recipientId_pastoralId_cycleYear: { recipientId, pastoralId, cycleYear } },
        select: enrollmentSelect,
        });
    }

    async findByRecipient(recipientId: number): Promise<Enrollment[]> {
        return this.db.recipientEnrollment.findMany({
        where: { recipientId },
        orderBy: { enrolledAt: "desc" },
        select: enrollmentSelect,
        });
    }

    async findByPastoral(
        pastoralId: number,
        cycleYear: number,
        status?: EnrollmentStatus
    ): Promise<Enrollment[]> {
        return this.db.recipientEnrollment.findMany({
        where: { pastoralId, cycleYear, ...(status ? { status } : {}) },
        orderBy: [{ queuePosition: "asc" }, { enrolledAt: "asc" }, { id: "asc" }],
        select: enrollmentSelect,
        });
    }

    async countActive(pastoralId: number, cycleYear: number): Promise<number> {
        return this.db.recipientEnrollment.count({
        where: { pastoralId, cycleYear, status: "ATIVO" },
        });
    }

    async maxQueuePosition(pastoralId: number, cycleYear: number): Promise<number | null> {
        const result = await this.db.recipientEnrollment.aggregate({
        where: { pastoralId, cycleYear, status: "EM_ESPERA" },
        _max: { queuePosition: true },
        });
        return result._max.queuePosition;
    }

    async changeStatus(
        id: number,
        from: EnrollmentStatus,
        to: EnrollmentStatus,
        queuePosition: number | null,
        at: Date
    ): Promise<boolean> {
        const result = await this.db.recipientEnrollment.updateMany({
        where: { id, status: from },
        data: { status: to, queuePosition, statusChangedAt: at },
        });
        return result.count > 0;
    }

    async findJustification(enrollmentId: number, month: Date): Promise<AbsenceJustification | null> {
        return this.db.absenceJustification.findUnique({
        where: { enrollmentId_month: { enrollmentId, month } },
        select: justificationSelect,
        });
    }

    async addJustification(data: CreateJustificationInput): Promise<AbsenceJustification> {
        return this.db.absenceJustification.create({
        data: {
            enrollmentId: data.enrollmentId,
            month: data.month,
            reason: data.reason,
            registeredById: data.registeredById,
        },
        select: justificationSelect,
        });
    }

    async findJustificationsByPastoral(
        pastoralId: number,
        fromMonth: Date
    ): Promise<{ enrollmentId: number; month: Date }[]> {
        return this.db.absenceJustification.findMany({
        where: { enrollment: { pastoralId }, month: { gte: fromMonth } },
        select: { enrollmentId: true, month: true },
        });
    }

    async countByPastoral(pastoralId: number): Promise<number> {
        return this.db.recipientEnrollment.count({ where: { pastoralId } });
    }
}