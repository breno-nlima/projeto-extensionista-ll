import type {
    IEnrollmentRepository,
    Enrollment,
    AbsenceJustification,
} from "@/repositories/interfaces/enrollment.repository.interface";
import type { IPastoralRepository } from "@/repositories/interfaces/pastoral.repository.interface";
import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import type { IServiceRepository } from "@/repositories/interfaces/service.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import {
    requiresEnrollment,
    cycleYearFor,
    decideEnrollmentStatus,
    slotsToFill,
    hasLostPlace,
    absenceWindowMonth,
    absenceWindowStart,
    toMonthStart,
    validateJustification,
    type EnrollmentStatus,
} from "@/business-rules/enrollment.rules";
import { ok, fail, type Result, type Actor } from "@/services/result";

export type AbsenceEvaluation = {
    closedEnrollmentIds: number[];
    promotedEnrollmentIds: number[];
};

export class EnrollmentService {
    constructor(
        private readonly enrollmentRepo: IEnrollmentRepository,
        private readonly pastoralRepo: IPastoralRepository,
        private readonly recipientRepo: IRecipientRepository,
        private readonly serviceRepo: IServiceRepository,
        private readonly auditRepo: IAuditLogRepository, // Mongo, fora de transação
        private readonly now: () => Date = () => new Date()
    ) {}

    private async audit(actor: Actor, acao: string, entidadeIdAfetado: number): Promise<void> {
        try {
            await this.auditRepo.register({
                usuarioId: actor.userId,
                acao,
                entidadeAfetada: "recipient_enrollment",
                entidadeIdAfetado,
            });
        } catch (error) {
            console.error(`Falha ao registrar auditoria (${acao}, inscrição ${entidadeIdAfetado})`, error);
        }
    }

    // Promove o primeiro da fila enquanto houver vaga.
    private async fillVacancies(
        actor: Actor,
        pastoralId: number,
        capacity: number | null,
        cycleYear: number
    ): Promise<number[]> {
        const free = slotsToFill(capacity, await this.enrollmentRepo.countActive(pastoralId, cycleYear));
        if (free <= 0) return [];

        const waiting = await this.enrollmentRepo.findByPastoral(pastoralId, cycleYear, "EM_ESPERA");
        const promoted: number[] = [];
        for (const enrollment of waiting.slice(0, free)) {
            const done = await this.enrollmentRepo.changeStatus(
                enrollment.id,
                "EM_ESPERA",
                "ATIVO",
                null,
                this.now()
            );
            if (done) {
                promoted.push(enrollment.id);
                await this.audit(actor, "PROMOVER_DA_FILA", enrollment.id);
            }
        }
        return promoted;
    }

    // RN05 — inscreve na pastoral: ATIVO se houver vaga, senão entra na fila.
    async enroll(actor: Actor, recipientId: number, pastoralId: number): Promise<Result<Enrollment>> {
        const pastoral = await this.pastoralRepo.findById(pastoralId);
        if (!pastoral) return fail("NOT_FOUND", "Pastoral não encontrada.");
        if (!requiresEnrollment(pastoral.enrollmentMode))
            return fail("VALIDATION", "Esta pastoral atende por demanda livre e não usa inscrição.");

        const recipient = await this.recipientRepo.findSummaryById(recipientId);
        if (!recipient) return fail("NOT_FOUND", "Beneficiário não encontrado.");

        const now = this.now();
        const cycleYear = cycleYearFor(pastoral.enrollmentMode, now);
        const existing = await this.enrollmentRepo.findByRecipientAndPastoral(
            recipientId,
            pastoralId,
            cycleYear
        );
        if (existing && existing.status !== "ENCERRADO")
            return fail("CONFLICT", "O beneficiário já está inscrito (ou na fila de espera) nesta pastoral.");

        const activeCount = await this.enrollmentRepo.countActive(pastoralId, cycleYear);
        const status = decideEnrollmentStatus(pastoral.capacity, activeCount);
        const position =
            status === "EM_ESPERA"
                ? ((await this.enrollmentRepo.maxQueuePosition(pastoralId, cycleYear)) ?? 0) + 1
                : null;

        let enrollment: Enrollment | null;
        if (existing) {
            // Reinscrição de quem foi encerrado no mesmo ciclo: reaproveita a linha.
            const done = await this.enrollmentRepo.changeStatus(existing.id, "ENCERRADO", status, position, now);
            if (!done) return fail("CONFLICT", "A inscrição foi alterada por outra pessoa. Atualize e tente de novo.");
            enrollment = await this.enrollmentRepo.findById(existing.id);
        } else {
            enrollment = await this.enrollmentRepo.create({
                recipientId,
                pastoralId,
                status,
                queuePosition: position,
                cycleYear,
            });
        }
        if (!enrollment) return fail("NOT_FOUND", "Inscrição não encontrada.");

        await this.audit(actor, status === "ATIVO" ? "INSCREVER" : "ENTRAR_NA_FILA", enrollment.id);
        return ok(enrollment);
    }

    // Encerra a inscrição (saída manual) e libera a vaga para o primeiro da fila.
    async close(actor: Actor, enrollmentId: number): Promise<Result<Enrollment>> {
        if (actor.accessLevel !== "COORDENADOR")
            return fail("FORBIDDEN", "Apenas coordenadores podem encerrar inscrições.");

        const enrollment = await this.enrollmentRepo.findById(enrollmentId);
        if (!enrollment) return fail("NOT_FOUND", "Inscrição não encontrada.");
        if (enrollment.status === "ENCERRADO") return fail("CONFLICT", "A inscrição já está encerrada.");

        const done = await this.enrollmentRepo.changeStatus(
            enrollment.id,
            enrollment.status,
            "ENCERRADO",
            null,
            this.now()
        );
        if (!done) return fail("CONFLICT", "A inscrição foi alterada por outra pessoa. Atualize e tente de novo.");

        await this.audit(actor, "ENCERRAR_INSCRICAO", enrollment.id);

        const pastoral = await this.pastoralRepo.findById(enrollment.pastoralId);
        if (pastoral) {
            await this.fillVacancies(actor, pastoral.id, pastoral.capacity, enrollment.cycleYear);
        }

        const updated = await this.enrollmentRepo.findById(enrollment.id);
        if (!updated) return fail("NOT_FOUND", "Inscrição não encontrada.");
        return ok(updated);
    }

    // RN05 — justifica a falta de um mês (evita a perda da vaga, conforme a pastoral).
    async justifyAbsence(
        actor: Actor,
        enrollmentId: number,
        month: Date,
        reason: string
    ): Promise<Result<AbsenceJustification>> {
        const enrollment = await this.enrollmentRepo.findById(enrollmentId);
        if (!enrollment) return fail("NOT_FOUND", "Inscrição não encontrada.");
        if (enrollment.status !== "ATIVO")
            return fail("CONFLICT", "Só é possível justificar faltas de inscrições ativas.");

        const pastoral = await this.pastoralRepo.findById(enrollment.pastoralId);
        if (!pastoral) return fail("NOT_FOUND", "Pastoral não encontrada.");
        if (pastoral.enrollmentMode !== "MONTHLY_QUOTA")
            return fail("VALIDATION", "Esta pastoral não controla faltas.");

        const monthStart = toMonthStart(month);
        const invalid = validateJustification(monthStart, reason, this.now());
        if (invalid) return fail("VALIDATION", invalid);

        const existing = await this.enrollmentRepo.findJustification(enrollmentId, monthStart);
        if (existing) return fail("CONFLICT", "Esse mês já tem justificativa.");

        const justification = await this.enrollmentRepo.addJustification({
            enrollmentId,
            month: monthStart,
            reason: reason.trim(),
            registeredById: actor.userId,
        });

        await this.audit(actor, "JUSTIFICAR_FALTA", enrollmentId);
        return ok(justification);
    }

    // RN05 — aplica o corte por faltas na pastoral e promove a fila.
    // É idempotente: pode rodar à mão agora e por agendamento depois.
    async evaluateAbsences(actor: Actor, pastoralId: number): Promise<Result<AbsenceEvaluation>> {
        if (actor.accessLevel !== "COORDENADOR")
            return fail("FORBIDDEN", "Apenas coordenadores podem avaliar faltas.");

        const pastoral = await this.pastoralRepo.findById(pastoralId);
        if (!pastoral) return fail("NOT_FOUND", "Pastoral não encontrada.");
        if (pastoral.enrollmentMode !== "MONTHLY_QUOTA")
            return fail("VALIDATION", "Esta pastoral não controla faltas.");

        const now = this.now();
        const cycleYear = cycleYearFor(pastoral.enrollmentMode, now);
        const limit = pastoral.absenceLimitMonths;

        const active = await this.enrollmentRepo.findByPastoral(pastoralId, cycleYear, "ATIVO");
        const services = await this.serviceRepo.findServiceDatesByPastoralSince(
            pastoralId,
            absenceWindowStart(now, limit)
        );
        const justifications = await this.enrollmentRepo.findJustificationsByPastoral(
            pastoralId,
            absenceWindowMonth(now, limit)
        );

        const servicesByRecipient = new Map<number, Date[]>();
        for (const s of services) {
            const list = servicesByRecipient.get(s.recipientId) ?? [];
            list.push(s.serviceDate);
            servicesByRecipient.set(s.recipientId, list);
        }
        const justifiedByEnrollment = new Map<number, Date[]>();
        for (const j of justifications) {
            const list = justifiedByEnrollment.get(j.enrollmentId) ?? [];
            list.push(j.month);
            justifiedByEnrollment.set(j.enrollmentId, list);
        }

        const closed: number[] = [];
        for (const enrollment of active) {
            const lost = hasLostPlace({
                limit,
                justificationPreventsLoss: pastoral.justificationPreventsLoss,
                activeSince: enrollment.statusChangedAt,
                attendedServiceDates: servicesByRecipient.get(enrollment.recipientId) ?? [],
                justifiedMonths: justifiedByEnrollment.get(enrollment.id) ?? [],
                now,
            });
            if (!lost) continue;

            const done = await this.enrollmentRepo.changeStatus(enrollment.id, "ATIVO", "ENCERRADO", null, now);
            if (done) {
                closed.push(enrollment.id);
                await this.audit(actor, "ENCERRAR_POR_FALTAS", enrollment.id);
            }
        }

        const promoted = await this.fillVacancies(actor, pastoralId, pastoral.capacity, cycleYear);
        return ok({ closedEnrollmentIds: closed, promotedEnrollmentIds: promoted });
    }

    async listByPastoral(pastoralId: number, status?: EnrollmentStatus): Promise<Result<Enrollment[]>> {
        const pastoral = await this.pastoralRepo.findById(pastoralId);
        if (!pastoral) return fail("NOT_FOUND", "Pastoral não encontrada.");
        const cycleYear = cycleYearFor(pastoral.enrollmentMode, this.now());
        return ok(await this.enrollmentRepo.findByPastoral(pastoralId, cycleYear, status));
    }

    async listByRecipient(recipientId: number): Promise<Result<Enrollment[]>> {
        return ok(await this.enrollmentRepo.findByRecipient(recipientId));
    }
}