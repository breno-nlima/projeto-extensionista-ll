import type { INotificationRepository, NotificationTarget } from "@/repositories/interfaces/notification.repository.interface";
import type { IWhatsappSender } from "@/services/interfaces/whatsapp-sender";
import {
    dueReminder,
    reminderWindow,
    isSendingHour,
    normalizeBrazilianPhone,
} from "@/business-rules/notification.rules";
import { requiresEnrollment, cycleYearFor } from "@/business-rules/enrollment.rules";
import { buildReminderMessage } from "@/services/notification-templates";
import { ok, type Result } from "@/services/result";

export type DispatchSummary = {
    sent: number;
    failed: number;
    skipped: number; // sem celular válido
};

export class NotificationService {
    constructor(
        private readonly notificationRepo: INotificationRepository,
        private readonly sender: IWhatsappSender,
        private readonly now: () => Date = () => new Date(),
        private readonly pauseMs: number = 1500,
        private readonly sleep: (ms: number) => Promise<void> = (ms) =>
            new Promise((resolve) => setTimeout(resolve, ms))
    ) {}

    // RN18 — envia os avisos devidos hoje. Pode ser chamado várias vezes no dia:
    // o log impede o envio repetido.
    async dispatchDueReminders(): Promise<Result<DispatchSummary>> {
        const now = this.now();
        const summary: DispatchSummary = { sent: 0, failed: 0, skipped: 0 };
        if (!isSendingHour(now)) return ok(summary);

        const { from, to } = reminderWindow(now);
        const activities = await this.notificationRepo.findUpcomingConfirmedActivities(from, to);
        const targetsByPastoral = new Map<number, NotificationTarget[]>();

        for (const activity of activities) {
            if (!requiresEnrollment(activity.enrollmentMode)) continue;
            const kind = dueReminder(activity.dateTime, now);
            if (!kind) continue;

            let targets = targetsByPastoral.get(activity.pastoralId);
            if (!targets) {
                targets = await this.notificationRepo.findNotificationTargets(
                    activity.pastoralId,
                    cycleYearFor(activity.enrollmentMode, now)
                );
                targetsByPastoral.set(activity.pastoralId, targets);
            }

            for (const target of targets) {
                const phone = normalizeBrazilianPhone(target.phone);
                if (!phone) {
                    summary.skipped++;
                    continue;
                }
                if (!(await this.notificationRepo.tryClaim(activity.id, target.recipientId, kind))) {
                    continue; // já enviado ou em andamento
                }

                const text = buildReminderMessage({
                    recipientName: target.name,
                    activityTitle: activity.title,
                    pastoralName: activity.pastoralName,
                    dateTime: activity.dateTime,
                    location: activity.location,
                    kind,
                });

                // O envio fica separado do registro: se gravar o "enviado" falhar,
                // não marcamos como falha (seria reenviado e duplicaria a mensagem).
                let errorMessage: string | null = null;
                try {
                    await this.sender.send(phone, text);
                } catch (error) {
                    errorMessage = error instanceof Error ? error.message : "Erro desconhecido.";
                }

                if (errorMessage === null) {
                    await this.notificationRepo.markSent(activity.id, target.recipientId, kind);
                    summary.sent++;
                } else {
                    await this.notificationRepo.markFailed(activity.id, target.recipientId, kind, errorMessage);
                    summary.failed++;
                }

                await this.sleep(this.pauseMs);
            }
        }

        return ok(summary);
    }
}