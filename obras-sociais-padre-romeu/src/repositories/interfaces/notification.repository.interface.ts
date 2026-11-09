import type { EnrollmentMode } from "@/business-rules/services-status.rules";

export interface UpcomingActivity {
    id: number;
    title: string;
    dateTime: Date;
    location: string | null;
    pastoralId: number;
    pastoralName: string;
    enrollmentMode: EnrollmentMode;
}

export interface NotificationTarget {
    recipientId: number;
    name: string;
    phone: string | null;
}

export interface INotificationRepository {
    // Atividades com data confirmada no intervalo.
    findUpcomingConfirmedActivities(from: Date, to: Date): Promise<UpcomingActivity[]>;
    // Inscritos ATIVOS da pastoral que deram consentimento de WhatsApp.
    findNotificationTargets(pastoralId: number, cycleYear: number): Promise<NotificationTarget[]>;
    // Reserva o aviso (atividade + beneficiário + tipo). false se já foi enviado ou está em andamento.
    // Avisos que falharam podem ser reservados de novo.
    tryClaim(activityId: number, recipientId: number, kind: string): Promise<boolean>;
    markSent(activityId: number, recipientId: number, kind: string): Promise<void>;
    markFailed(activityId: number, recipientId: number, kind: string, error: string): Promise<void>;
}