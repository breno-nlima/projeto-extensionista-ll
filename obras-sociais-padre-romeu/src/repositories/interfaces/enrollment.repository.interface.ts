import type { EnrollmentStatus } from "@/business-rules/enrollment.rules";

export interface Enrollment {
    id: number;
    recipientId: number;
    pastoralId: number;
    status: EnrollmentStatus;
    queuePosition: number | null;
    cycleYear: number;
    enrolledAt: Date;
    statusChangedAt: Date;
}

export interface CreateEnrollmentInput {
    recipientId: number;
    pastoralId: number;
    status: EnrollmentStatus;
    queuePosition: number | null;
    cycleYear: number;
}

export interface AbsenceJustification {
    id: number;
    enrollmentId: number;
    month: Date;
    reason: string;
    registeredById: number | null;
}

export interface CreateJustificationInput {
    enrollmentId: number;
    month: Date;
    reason: string;
    registeredById: number;
}

export interface IEnrollmentRepository {
    create(data: CreateEnrollmentInput): Promise<Enrollment>;
    findById(id: number): Promise<Enrollment | null>;
    findByRecipientAndPastoral(
        recipientId: number,
        pastoralId: number,
        cycleYear: number
    ): Promise<Enrollment | null>;
    findByRecipient(recipientId: number): Promise<Enrollment[]>;
    findByPastoral(
        pastoralId: number,
        cycleYear: number,
        status?: EnrollmentStatus
    ): Promise<Enrollment[]>; // fila (EM_ESPERA) sai ordenada por posição
    countActive(pastoralId: number, cycleYear: number): Promise<number>;
    maxQueuePosition(pastoralId: number, cycleYear: number): Promise<number | null>;
    // Troca de estado com condição (`from`), para não duas pessoas mexerem ao mesmo tempo.
    changeStatus(
        id: number,
        from: EnrollmentStatus,
        to: EnrollmentStatus,
        queuePosition: number | null,
        at: Date
    ): Promise<boolean>;

    findJustification(enrollmentId: number, month: Date): Promise<AbsenceJustification | null>;
    addJustification(data: CreateJustificationInput): Promise<AbsenceJustification>;
    findJustificationsByPastoral(
        pastoralId: number,
        fromMonth: Date
    ): Promise<{ enrollmentId: number; month: Date }[]>;
    countByPastoral(pastoralId: number): Promise<number>;
}