import { PrismaUnitOfWork } from "@/repositories/prisma-unit-of-work";
import { AgentRepository } from "@/repositories/prisma/agent.repository";
import { CredentialRepository } from "@/repositories/prisma/credential.repository";
import { RecipientRepository } from "@/repositories/prisma/recipient.repository";
import { RecipientPhotoRepository } from "@/repositories/prisma/recipient-photo.repository";
import { ServiceRepository } from "@/repositories/prisma/service.repository";
import { ActivityRepository } from "@/repositories/prisma/activity.repository";
import { PastoralRepository } from "@/repositories/prisma/pastoral.repository";
import { PerformanceRepository } from "@/repositories/prisma/performance.repository";
import { FamilyRepository } from "@/repositories/prisma/family.repository";
import { DependentRepository } from "@/repositories/prisma/dependent.repository";
import { EnrollmentRepository } from "@/repositories/prisma/enrollment.repository";
import { EligibilityReviewRepository } from "@/repositories/prisma/eligibility-review.repositories"
import { ReferralRepository } from "@/repositories/prisma/referral.repository";
import { NotificationRepository } from "@/repositories/prisma/notification.repository";
// AJUSTE: nome e caminho do repository de auditoria (Mongo) que você já tem.
import { AuditLogRepository } from "@/repositories/mongoose/audit-log.repository";
import { AuditService } from "@/services/audit.service";
import { BcryptPasswordHasher } from "@/lib/security/bcrypt-password-hasher";
import { CryptoTokenGenerator } from "@/lib/security/crypto-token-generator";
import { ConsoleEmailSender } from "@/lib/email/console-email-sender";
import { S3FileStorage } from "@/lib/storage/s3-file-storage";
import { SharpImageProcessor } from "@/lib/storage/sharp-image-processor";
import { ConsoleWhatsappSender } from "@/lib/whatsapp/console-whatsapp-sender";
import { EvolutionWhatsappSender } from "@/lib/whatsapp/evolution-whatsapp-sender";
import type { IFileStorage } from "@/services/interfaces/file-storage";

import { AuthService } from "@/services/auth.service";
import { AgentService } from "@/services/agent.service";
import { RecipientService } from "@/services/recipient.service";
import { RecipientPhotoService } from "@/services/recipient-photo.service";
import { TreatmentService } from "@/services/treatment.service";
import { ReportService } from "@/services/report.service";
import { PastoralService } from "@/services/pastoral.service";
import { ActivityService } from "@/services/activity.service";
import { FamilyService } from "@/services/family.service";
import { DependentService } from "@/services/dependent.service";
import { PerformanceService } from "@/services/performance.service";
import { EnrollmentService } from "@/services/enrollment.service";
import { EligibilityReviewService } from "@/services/eligibility-review.service";
import { ReferralService } from "@/services/referral.service";
import { NotificationService } from "@/services/notification.service";
import { WhatsAppNotificationLogRepository } from "@/repositories/mongoose/whatsapp-notification-log.repository";
import {
    ConsoleWhatsappStatusChecker,
    EvolutionStatusChecker,
} from "@/lib/whatsapp/whatsapp-status-checkers";
import { WhatsappMessageService } from "@/services/whatsapp-message.service";

// O armazenamento só é criado no primeiro uso: sem as variáveis S3_* no .env,
// o resto do sistema (login, cadastros) continua funcionando.
class LazyFileStorage implements IFileStorage {
    private instance: IFileStorage | null = null;

    private get storage(): IFileStorage {
        return (this.instance ??= new S3FileStorage());
    }

    put(key: string, body: Uint8Array, contentType: string): Promise<void> {
        return this.storage.put(key, body, contentType);
    }
    delete(key: string): Promise<void> {
        return this.storage.delete(key);
    }
    getSignedUrl(key: string, expiresInSeconds: number): Promise<string> {
        return this.storage.getSignedUrl(key, expiresInSeconds);
    }
}

function createContainer() {
    // Auditoria (Mongo, fora das transações do Postgres)
    const auditRepo = new AuditLogRepository();
    const uow = new PrismaUnitOfWork();

    // Repositories
    const agentRepo = new AgentRepository();
    const credentialRepo = new CredentialRepository();
    const recipientRepo = new RecipientRepository();
    const photoRepo = new RecipientPhotoRepository();
    const serviceRepo = new ServiceRepository();
    const activityRepo = new ActivityRepository();
    const pastoralRepo = new PastoralRepository();
    const performanceRepo = new PerformanceRepository();
    const familyRepo = new FamilyRepository();
    const dependentRepo = new DependentRepository();
    const enrollmentRepo = new EnrollmentRepository();
    const reviewRepo = new EligibilityReviewRepository();
    const referralRepo = new ReferralRepository();
    const notificationRepo = new NotificationRepository();
    const useEvolution = process.env.WHATSAPP_SENDER === "evolution";
    const whatsappSender = useEvolution ? new EvolutionWhatsappSender() : new ConsoleWhatsappSender();
    const whatsappStatusChecker = useEvolution
        ? new EvolutionStatusChecker()
        : new ConsoleWhatsappStatusChecker();
    const whatsappLogRepo = new WhatsAppNotificationLogRepository();

    // Infraestrutura
    const hasher = new BcryptPasswordHasher();
    const tokens = new CryptoTokenGenerator();
    const emailSender = new ConsoleEmailSender(); // trocar pelo ResendEmailSender quando houver domínio
    const storage = new LazyFileStorage();
    const imageProcessor = new SharpImageProcessor();

    // Services
    const authService = new AuthService(
        credentialRepo,
        hasher,
        tokens,
        emailSender,
        uow,
        auditRepo,
        process.env.APP_URL ?? "http://localhost:3000"
    );
    const recipientService = new RecipientService(
        recipientRepo,
        serviceRepo,
        uow,
        photoRepo,
        storage,
        auditRepo
    );

    return {
        authService,
        recipientService,
        agentService: new AgentService(
            agentRepo,
            credentialRepo,
            pastoralRepo,
            activityRepo,
            performanceRepo,
            authService,
            uow,
            auditRepo
        ),
        recipientPhotoService: new RecipientPhotoService(photoRepo, storage, imageProcessor, auditRepo),
        treatmentService: new TreatmentService(
            serviceRepo,
            activityRepo,
            pastoralRepo,
            recipientRepo,
            recipientService,
            referralRepo,
            auditRepo
        ),
        reportService: new ReportService(serviceRepo, pastoralRepo, recipientRepo),
        pastoralService: new PastoralService(
            pastoralRepo,
            agentRepo,
            activityRepo,
            performanceRepo,
            enrollmentRepo,
            auditRepo
        ),
        activityService: new ActivityService(activityRepo, pastoralRepo, agentRepo, serviceRepo, auditRepo),
        familyService: new FamilyService(familyRepo, dependentRepo, recipientRepo, auditRepo),
        dependentService: new DependentService(dependentRepo, familyRepo, recipientRepo, auditRepo),
        performanceService: new PerformanceService(performanceRepo, agentRepo, pastoralRepo, auditRepo),
        enrollmentService: new EnrollmentService(
            enrollmentRepo,
            pastoralRepo,
            recipientRepo,
            serviceRepo,
            auditRepo
        ),
        eligibilityReviewService: new EligibilityReviewService(reviewRepo, recipientRepo, auditRepo),
        referralService: new ReferralService(referralRepo, pastoralRepo, recipientRepo, auditRepo),
        notificationService: new NotificationService(notificationRepo, whatsappSender),
        whatsappMessageService: new WhatsappMessageService(
            recipientRepo,
            whatsappLogRepo,
            whatsappSender,
            whatsappStatusChecker,
            auditRepo
        ),
        auditService: new AuditService(auditRepo),
    };
}

export type Container = ReturnType<typeof createContainer>;

// Em desenvolvimento o Next recarrega os módulos a cada alteração: guardar no globalThis
// evita criar conexões e instâncias novas toda vez.
const globalForContainer = globalThis as unknown as { __container?: Container };
export const container: Container = (globalForContainer.__container ??= createContainer());