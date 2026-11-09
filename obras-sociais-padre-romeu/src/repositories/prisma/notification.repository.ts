import { prismaPostgres } from "@/lib/prisma.postgres";
import { DbClient } from "@/lib/db-client";
import type {
    INotificationRepository,
    UpcomingActivity,
    NotificationTarget,
} from "@/repositories/interfaces/notification.repository.interface";
import type { EnrollmentMode } from "@/business-rules/services-status.rules";

export class NotificationRepository implements INotificationRepository {
    constructor(private readonly db: DbClient = prismaPostgres) {}

    async findUpcomingConfirmedActivities(from: Date, to: Date): Promise<UpcomingActivity[]> {
        const raw = await this.db.activity.findMany({
        where: { dateConfirmedAt: { not: null }, dateTime: { gte: from, lte: to } },
        select: {
            id: true,
            title: true,
            dateTime: true,
            location: true,
            pastoral: { select: { id: true, name: true, enrollmentMode: true } },
        },
        });
        return raw.map((a) => ({
        id: a.id,
        title: a.title,
        dateTime: a.dateTime,
        location: a.location,
        pastoralId: a.pastoral.id,
        pastoralName: a.pastoral.name,
        enrollmentMode: a.pastoral.enrollmentMode as EnrollmentMode,
        }));
    }

    async findNotificationTargets(pastoralId: number, cycleYear: number): Promise<NotificationTarget[]> {
        const raw = await this.db.recipientEnrollment.findMany({
        where: {
            pastoralId,
            cycleYear,
            status: "ATIVO",
            recipient: { whatsappConsentAt: { not: null } },
        },
        select: { recipient: { select: { userId: true, user: { select: { name: true, phone: true } } } } },
        });
        return raw.map((e) => ({
        recipientId: e.recipient.userId,
        name: e.recipient.user.name,
        phone: e.recipient.user.phone,
        }));
    }

    async tryClaim(activityId: number, recipientId: number, kind: string): Promise<boolean> {
        const created = await this.db.notificationLog.createMany({
        data: [{ activityId, recipientId, kind, status: "ENVIANDO" }],
        skipDuplicates: true,
        });
        if (created.count > 0) return true;

        // Já existe: só reserva de novo se a tentativa anterior falhou.
        const retried = await this.db.notificationLog.updateMany({
        where: { activityId, recipientId, kind, status: "FALHOU" },
        data: { status: "ENVIANDO", error: null },
        });
        return retried.count > 0;
    }

    async markSent(activityId: number, recipientId: number, kind: string): Promise<void> {
        await this.db.notificationLog.updateMany({
        where: { activityId, recipientId, kind },
        data: { status: "ENVIADO", error: null },
        });
    }

    async markFailed(activityId: number, recipientId: number, kind: string, error: string): Promise<void> {
        await this.db.notificationLog.updateMany({
        where: { activityId, recipientId, kind },
        data: { status: "FALHOU", error: error.slice(0, 255) },
        });
    }
}