import type { IRecipientRepository } from "@/repositories/interfaces/recipient.repository.interface";
import type { IWhatsAppNotificationLogRepository } from "@/repositories/interfaces/whatsapp-notification-log.repository.interface";
import type { IAuditLogRepository } from "@/repositories/interfaces/audit-log.repository.interface";
import type { IWhatsappSender } from "@/services/interfaces/whatsapp-sender";
import type { IWhatsappStatusChecker } from "@/services/interfaces/whatsapp-status";
import type { WhatsAppNotificationType } from "@/lib/whatsapp-types";
import { canBroadcastNotifications, canViewMessageLogs } from "@/business-rules/acess-control.rules";
import { isSendingHour } from "@/business-rules/notification.rules";
import {
    checkWhatsappContact,
    selectBroadcastTargets,
    MAX_BROADCAST_TARGETS,
    type BroadcastTarget,
} from "@/business-rules/whatsapp-message.rules";
import {
    buildAppointmentMessage,
    buildBroadcastMessage,
    buildCustomMessage,
    buildDonationMessage,
    type DonationType,
} from "@/services/whatsapp-message-templates";
import { auditSafely } from "@/services/audit";
import { ok, fail, type Actor, type Result } from "@/services/result";

export type SendOutcome = { recipientId: number; recipientName: string; type: WhatsAppNotificationType };

export type BroadcastPlan = {
    message: string;
    type: WhatsAppNotificationType;
    targets: BroadcastTarget[];
    skippedNoConsent: number;
    skippedInvalidPhone: number;
};

export type BroadcastSummary = {
    sent: number;
    failed: number;
    notSent: number; // não enviadas (fora do horário ou outro comunicado em andamento)
    stoppedOutsideHours: boolean;
};

const DONATION_LOG_TYPE: Record<DonationType, WhatsAppNotificationType> = {
    CESTA_BASICA: "DOACAO_CESTA_BASICA",
    PAO_E_SOPA: "DOACAO_PAO_SOPA",
    ROUPAS_E_ENXOVAL: "DOACAO_ROUPAS_ITENS",
    OUTROS: "DOACAO_ROUPAS_ITENS",
};

export class WhatsappMessageService {
    // Um comunicado em massa por vez (o service é único no container).
    private broadcastRunning = false;

    constructor(
        private readonly recipientRepo: IRecipientRepository,
        private readonly logRepo: IWhatsAppNotificationLogRepository,
        private readonly sender: IWhatsappSender,
        private readonly statusChecker: IWhatsappStatusChecker,
        private readonly auditRepo: IAuditLogRepository,
        private readonly now: () => Date = () => new Date(),
        private readonly pauseMs: number = 1500,
        private readonly sleep: (ms: number) => Promise<void> = (ms) =>
            new Promise((resolve) => setTimeout(resolve, ms))
    ) {}

    // ---------- Envios individuais ----------

    async notifyDonationReady(
        actor: Actor,
        input: {
            recipientId: number;
            donationType: DonationType;
            pickupDate: string;
            location?: string;
            instructions?: string;
        }
    ): Promise<Result<SendOutcome>> {
        const target = await this.loadTarget(input.recipientId);
        if (!target.ok) return target;

        const text = buildDonationMessage({ name: target.data.name, ...input });
        return this.deliver(actor, target.data, DONATION_LOG_TYPE[input.donationType], text);
    }

    async notifyAppointment(
        actor: Actor,
        input: {
            recipientId: number;
            specialty: string;
            dateTime: string;
            doctorName?: string;
            location?: string;
        }
    ): Promise<Result<SendOutcome>> {
        const target = await this.loadTarget(input.recipientId);
        if (!target.ok) return target;

        const text = buildAppointmentMessage({ name: target.data.name, ...input });
        return this.deliver(actor, target.data, "AGENDAMENTO_AMBULATORIO", text);
    }

    async sendCustom(
        actor: Actor,
        input: { recipientId: number; message: string; type?: WhatsAppNotificationType }
    ): Promise<Result<SendOutcome>> {
        const target = await this.loadTarget(input.recipientId);
        if (!target.ok) return target;

        const text = buildCustomMessage({ name: target.data.name, message: input.message });
        return this.deliver(actor, target.data, input.type ?? "COMUNICADO_GERAL", text);
    }

    // ---------- Comunicado em massa ----------
    // Em duas etapas: prepareBroadcast valida e responde rápido; executeBroadcast roda em segundo plano.

    async prepareBroadcast(
        actor: Actor,
        input: {
            message: string;
            type: WhatsAppNotificationType;
            filterVulnerabilityRisk?: "BAIXO" | "MEDIO" | "ALTO";
        }
    ): Promise<Result<BroadcastPlan>> {
        if (!canBroadcastNotifications(actor.accessLevel)) {
            return fail("FORBIDDEN", "Apenas coordenadores podem enviar comunicados para todos.");
        }
        if (!isSendingHour(this.now())) {
            return fail("VALIDATION", "Comunicados só podem ser enviados entre 8h e 20h.");
        }
        if (this.broadcastRunning) {
            return fail("CONFLICT", "Já existe um comunicado em andamento. Aguarde ele terminar.");
        }

        const selection = selectBroadcastTargets(
            await this.recipientRepo.findAll(),
            input.filterVulnerabilityRisk
        );
        if (selection.targets.length === 0) {
            return fail("VALIDATION", "Nenhum beneficiário elegível (com consentimento e celular válido).");
        }
        if (selection.targets.length > MAX_BROADCAST_TARGETS) {
            return fail(
                "VALIDATION",
                `O comunicado alcançaria ${selection.targets.length} pessoas (limite: ${MAX_BROADCAST_TARGETS}). Use o filtro de risco para reduzir.`
            );
        }

        return ok({
            message: input.message,
            type: input.type,
            targets: selection.targets,
            skippedNoConsent: selection.skippedNoConsent,
            skippedInvalidPhone: selection.skippedInvalidPhone,
        });
    }

    async executeBroadcast(actor: Actor, plan: BroadcastPlan): Promise<BroadcastSummary> {
        const summary: BroadcastSummary = { sent: 0, failed: 0, notSent: 0, stoppedOutsideHours: false };
        if (this.broadcastRunning) {
            summary.notSent = plan.targets.length;
            return summary;
        }

        this.broadcastRunning = true;
        try {
            for (let i = 0; i < plan.targets.length; i++) {
                // O envio pode atravessar as 20h: para na hora, sem mandar mensagem de noite.
                if (!isSendingHour(this.now())) {
                    summary.stoppedOutsideHours = true;
                    summary.notSent = plan.targets.length - i;
                    break;
                }

                const target = plan.targets[i];
                const text = buildBroadcastMessage({ name: target.name, message: plan.message });
                const result = await this.deliver(actor, target, plan.type, text);
                if (result.ok) summary.sent++;
                else summary.failed++;

                await this.sleep(this.pauseMs);
            }
        } finally {
            this.broadcastRunning = false;
        }
        return summary;
    }

    // ---------- Consulta ----------

    // Status da conexão para qualquer agente; histórico (telefone + texto) só para quem pode ver.
    async getOverview(
        actor: Actor,
        recipientId?: number
    ): Promise<Result<{ evolutionStatus: { state: string; connected: boolean }; recentLogs: unknown[] | null }>> {
        const evolutionStatus = await this.statusChecker.check();

        let recentLogs: unknown[] | null = null;
        if (canViewMessageLogs(actor.accessLevel)) {
            recentLogs = recipientId
                ? await this.logRepo.findByRecipientId(recipientId)
                : await this.logRepo.findRecentLogs(20);
        }
        return ok({ evolutionStatus, recentLogs });
    }

    // ---------- Internos ----------

    private async loadTarget(recipientId: number): Promise<Result<BroadcastTarget>> {
        const recipient = await this.recipientRepo.findById(recipientId);
        if (!recipient) return fail("NOT_FOUND", "Beneficiário não encontrado.");

        const contact = checkWhatsappContact(recipient);
        if (!contact.allowed) {
            return contact.reason === "NO_CONSENT"
                ? fail("CONFLICT", "O beneficiário não autorizou receber mensagens por WhatsApp.")
                : fail("VALIDATION", "O beneficiário não tem um celular válido cadastrado.");
        }
        return ok({ recipientId: recipient.userId, name: recipient.user.name, phone: contact.phone });
    }

    // Envia, registra no log do Mongo e audita. O erro técnico fica só no log, não vai ao cliente.
    private async deliver(
        actor: Actor,
        target: BroadcastTarget,
        type: WhatsAppNotificationType,
        text: string
    ): Promise<Result<SendOutcome>> {
        let errorMessage: string | null = null;
        try {
            await this.sender.send(target.phone, text);
        } catch (error) {
            errorMessage = error instanceof Error ? error.message : "Erro desconhecido.";
        }

        const sent = errorMessage === null;
        await this.logRepo.createLog({
            recipientId: target.recipientId,
            recipientName: target.name,
            phoneNumber: target.phone,
            type,
            messageContent: text,
            status: sent ? "SENT" : "FAILED",
            errorMessage: errorMessage ?? undefined,
            sentAt: sent ? this.now() : undefined,
        });

        if (!sent) return fail("EXTERNAL_FAILURE", "Não foi possível enviar a mensagem. Tente novamente.");

        await auditSafely(this.auditRepo, actor, `WHATSAPP_NOTIFY_${type}`, "recipient", target.recipientId);
        return ok({ recipientId: target.recipientId, recipientName: target.name, type });
    }
}