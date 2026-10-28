import type {
    IRecipientRepository,
    CreateRecipientInput,
    UpdateRecipientInput,
    Recipient,
    RecipientSummary,
} from "@/repositories/interfaces/recipient.repository.interface";
import type { IServiceRepository } from "@/repositories/interfaces/service.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { IUnitOfWork } from "@/services/interfaces/unit-of-work";
import { resolveRecipientVisibility, canDeleteRecipient } from "@/business-rules/acess-control.rules";
import {
    decideRecipientRegistration,
    validateCpfFormat,
    validateIndividualIncome,
} from "@/business-rules/recipient.rules";
import {
    detectCrossPastoralAttendance,
    type CrossPastoralAlert,
    type OtherPastoralAttendance,
} from "@/business-rules/services.rules";
import { ok, fail, type Result, type Actor } from "@/services/result";

export type RecipientView =
    | { visibility: "FULL"; data: Recipient }
    | { visibility: "SUMMARY"; data: RecipientSummary };

export class RecipientService {
    constructor(
        private readonly recipientRepo: IRecipientRepository,
        private readonly serviceRepo: IServiceRepository,
        private readonly uow: IUnitOfWork,
        private readonly auditRepo: IAuditLogRepository // vem do Mongo, fora da transação
    ) {}

    // A operação já foi confirmada no Postgres: se o log falhar, não desfazemos
    // nem devolvemos erro (a operação aconteceu). Só registramos a falha.
    private async audit(actor: Actor, acao: string, entidadeIdAfetado: number): Promise<void> {
        try {
            await this.auditRepo.register({
                usuarioId: actor.userId,
                acao,
                entidadeAfetada: "recipient",
                entidadeIdAfetado,
            });
        } catch (error) {
            console.error(`Falha ao registrar auditoria (${acao}, recipient ${entidadeIdAfetado})`, error);
        }
    }

    // RN01 — busca por CPF antes de criar; reaproveita o cadastro se já existir.
    async create(
        actor: Actor,
        data: CreateRecipientInput
    ): Promise<Result<{ userId: number; created: boolean }>> {
        const cpfCheck = validateCpfFormat(data.cpf);
        if (!cpfCheck.valid) return fail(cpfCheck.reason);

        const incomeCheck = validateIndividualIncome(data.individualIncome);
        if (!incomeCheck.valid) return fail(incomeCheck.reason);

        const result = await this.uow.run<Result<{ userId: number; created: boolean }>>(
            async ({ userRepo, recipientRepo }) => {
                const decision = decideRecipientRegistration(await userRepo.findByCpf(data.cpf));

                if (decision.action === "USE_EXISTING") {
                    const existing = await recipientRepo.findSummaryById(decision.existingUserId);
                    if (!existing) {
                        return fail("Este CPF já está cadastrado, mas não como beneficiário.");
                    }
                    return ok({ userId: existing.userId, created: false });
                }

                const created = await recipientRepo.create(data);
                return ok({ userId: created.userId, created: true });
            }
        );

        if (result.ok && result.data.created) {
            await this.audit(actor, "CRIAR_BENEFICIARIO", result.data.userId);
        }
        return result;
    }

    // RN02 — devolve resumo ou completo conforme o accessLevel de quem pede.
    async getById(actor: Actor, userId: number): Promise<Result<RecipientView>> {
        const visibility = resolveRecipientVisibility(actor.accessLevel);

        if (visibility === "FULL") {
            const recipient = await this.recipientRepo.findById(userId);
            if (!recipient) return fail("Beneficiário não encontrado.");
            return ok({ visibility: "FULL", data: recipient });
        }

        const summary = await this.recipientRepo.findSummaryById(userId);
        if (!summary) return fail("Beneficiário não encontrado.");
        return ok({ visibility: "SUMMARY", data: summary });
    }

    async list(actor: Actor): Promise<Result<RecipientView[]>> {
        const visibility = resolveRecipientVisibility(actor.accessLevel);

        if (visibility === "FULL") {
            const all = await this.recipientRepo.findAll();
            return ok(all.map((data) => ({ visibility: "FULL" as const, data })));
        }

        const all = await this.recipientRepo.findSummaryAll();
        return ok(all.map((data) => ({ visibility: "SUMMARY" as const, data })));
    }

    async update(
        actor: Actor,
        userId: number,
        data: UpdateRecipientInput
    ): Promise<Result<{ userId: number }>> {
        const incomeCheck = validateIndividualIncome(data.individualIncome);
        if (!incomeCheck.valid) return fail(incomeCheck.reason);

        const result = await this.uow.run<Result<{ userId: number }>>(async ({ recipientRepo }) => {
            if (!(await recipientRepo.findSummaryById(userId))) {
                return fail("Beneficiário não encontrado.");
            }
            await recipientRepo.update(userId, data);
            return ok({ userId });
        });

        if (result.ok) await this.audit(actor, "ATUALIZAR_BENEFICIARIO", userId);
        return result;
    }

    async delete(actor: Actor, userId: number): Promise<Result<{ userId: number }>> {
        if (!canDeleteRecipient(actor.accessLevel)) {
            return fail("Apenas coordenadores podem excluir beneficiários.");
        }

        // Sem esta trava o banco apagaria o beneficiário e deixaria os atendimentos dele
        // sem dono (recipientId nulo), o que muda os relatórios e some com o histórico.
        const attendances = await this.serviceRepo.findByRecipient(userId);
        if (attendances.length > 0) {
            return fail("Não é possível excluir um beneficiário com atendimentos registrados.");
        }

        const result = await this.uow.run<Result<{ userId: number }>>(async ({ recipientRepo }) => {
            if (!(await recipientRepo.findSummaryById(userId))) {
                return fail("Beneficiário não encontrado.");
            }
            await recipientRepo.delete(userId);
            return ok({ userId });
        });

        if (result.ok) await this.audit(actor, "EXCLUIR_BENEFICIARIO", userId);
        return result;
    }

    // RN06 — alerta de atendimento cruzado (atendimentos em OUTRAS pastorais).
    async checkCrossPastoralAttendance(
        recipientId: number,
        currentPastoralId: number
    ): Promise<Result<CrossPastoralAlert>> {
        const records = await this.serviceRepo.findByRecipientWithPastoral(recipientId);

        // Agrupa por pastoral guardando a data mais recente, ignorando a pastoral atual.
        const byPastoral = new Map<number, OtherPastoralAttendance>();
        for (const r of records) {
            if (r.pastoralId === currentPastoralId) continue;
            const current = byPastoral.get(r.pastoralId);
            if (!current || r.serviceDate > current.lastServiceDate) {
                byPastoral.set(r.pastoralId, {
                    pastoralId: r.pastoralId,
                    pastoralName: r.pastoralName,
                    lastServiceDate: r.serviceDate,
                });
            }
        }

        return ok(detectCrossPastoralAttendance([...byPastoral.values()]));
    }
}