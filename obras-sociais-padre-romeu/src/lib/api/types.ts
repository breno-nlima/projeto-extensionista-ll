import type { WhatsAppNotificationType } from "@/lib/whatsapp-types";

export type AgentAccessLevel = "AGENTE" | "COORDENADOR" | "EQUIPE_MEDICA";
export type VulnerabilityRisk = "BAIXO" | "MEDIO" | "ALTO";
export type EnrollmentMode = "CONTINUOUS" | "ANNUAL" | "FREE_DEMAND" | "MONTHLY_QUOTA";
export type EnrollmentStatus = "ATIVO" | "EM_ESPERA" | "SUSPENSO" | "ENCERRADO";
export type ServiceStatus = "CONFIRMADO" | "PENDENTE" | "ANONIMO";
export type EligibilityResult = "ELEGIVEL" | "INELEGIVEL" | "PENDENTE";
export type ReferralStatus = "PENDENTE" | "ATENDIDO" | "CANCELADO";
export type DonationType = "CESTA_BASICA" | "PAO_E_SOPA" | "ROUPAS_E_ENXOVAL" | "OUTROS";

export interface ActorDto {
  userId: number;
  accessLevel: AgentAccessLevel;
}

// ---------- Agents ----------
export interface AgentFullDto {
  userId: number;
  role: string | null;
  joinDate: string | null;
  areaOfWork: string | null;
  accessLevel: AgentAccessLevel;
  user: {
    name: string;
    cpf: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
  };
}

export interface AgentSummaryDto {
  userId: number;
  name: string;
  role: string | null;
  areaOfWork: string | null;
}

export type AgentViewDto =
  | { visibility: "FULL"; data: AgentFullDto }
  | { visibility: "SUMMARY"; data: AgentSummaryDto };

export interface AuditLogDto {
  id: string;
  usuarioId: number;
  acao: string;
  entidadeAfetada: string | null;
  entidadeIdAfetado: number | null;
  dataHora: string;
}

// ---------- Pastorals & Members ----------
export interface PastoralDto {
  id: number;
  name: string;
  description: string | null;
  areaOfWork: string | null;
  coordinatorId: number;
  coordinator: { user: { name: string } };
  enrollmentMode: EnrollmentMode;
  capacity: number | null;
  absenceLimitMonths: number;
  justificationPreventsLoss: boolean;
  serviceLimitPerActivity: number | null;
}

export interface PastoralMemberDto {
  agentId: number;
  name: string;
  roleInPastoral: string | null;
  startDate: string;
  endDate: string | null;
  status: string | null;
}

export interface PerformanceDto {
  agentId: number;
  pastoralId: number;
  roleInPastoral: string | null;
  startDate: string;
  endDate: string | null;
  status: string | null;
}

// ---------- Families & Dependents ----------
export interface FamilyFullDto {
  id: number;
  responsibleName: string;
  address: string | null;
  totalFamilyIncome: number | null;
  memberCount: number | null;
}

export type FamilySummaryDto = Omit<FamilyFullDto, "totalFamilyIncome">;

export type FamilyViewDto =
  | { visibility: "FULL"; data: FamilyFullDto }
  | { visibility: "SUMMARY"; data: FamilySummaryDto };

export interface DependentDto {
  id: number;
  familyId: number;
  name: string;
  birthDate: string | null;
  relationship: string | null;
  notes: string | null;
}

// ---------- Recipients ----------
export interface RecipientFullDto {
  userId: number;
  familyId: number;
  vulnerabilityStatus: string | null;
  vulnerabilityRisk: VulnerabilityRisk | null;
  individualIncome: number | null;
  notes: string | null;
  whatsappConsentAt: string | null;
  user: {
    name: string;
    cpf: string | null;
    email: string | null;
    phone: string | null;
    address: string | null;
  };
}

export interface RecipientSummaryDto {
  userId: number;
  name: string;
  cpf: string | null;
  address: string | null;
  whatsappConsentAt: string | null;
}

export type RecipientViewDto =
  | { visibility: "FULL"; data: RecipientFullDto }
  | { visibility: "SUMMARY"; data: RecipientSummaryDto };

export interface DuplicateCandidateDto {
  userId: number;
  name: string;
  birthDate: string;
}

export type CreateRecipientOutcomeDto =
  | { status: "CREATED"; userId: number }
  | { status: "EXISTING"; userId: number }
  | { status: "POSSIBLE_DUPLICATE"; candidates: DuplicateCandidateDto[] };

export interface ImageStatusDto {
  recipientId: number;
  hasPhoto: boolean;
  photoAllowed: boolean;
  blockedReason: string | null;
  authorization: {
    authorizedAt: string | null;
    expiresAt: string | null;
    authorizedBy: string | null;
  };
}

// ---------- Enrollments ----------
export interface EnrollmentDto {
  id: number;
  recipientId: number;
  pastoralId: number;
  status: EnrollmentStatus;
  queuePosition: number | null;
  cycleYear: number;
  enrolledAt: string;
  statusChangedAt: string;
}

export interface AbsenceJustificationDto {
  id: number;
  enrollmentId: number;
  month: string;
  reason: string;
  registeredById: number | null;
}

export interface AbsenceEvaluationDto {
  closedEnrollmentIds: number[];
  promotedEnrollmentIds: number[];
}

// ---------- Activities & Attendances ----------
export interface ActivityDto {
  id: number;
  pastoralId: number;
  responsibleAgentId: number;
  activityType: string | null;
  title: string;
  dateTime: string;
  location: string | null;
  dateConfirmedAt: string | null;
}

export interface ServiceDto {
  id: number;
  activityId: number;
  recipientId: number | null;
  serviceDate: string;
  notes: string | null;
  status: ServiceStatus;
  deliveryConfirmedAt: string | null;
  deliveryConfirmedById: number | null;
}

export type CrossPastoralAlertDto =
  | {
      hasAlert: true;
      attendances: { pastoralId: number; pastoralName: string; lastServiceDate: string }[];
    }
  | { hasAlert: false };

export interface RegisterServiceResultDto {
  service: ServiceDto;
  crossPastoralAlert: CrossPastoralAlertDto;
}

// ---------- Eligibility Reviews ----------
export interface EligibilityReviewDto {
  id: number;
  recipientId: number;
  reviewerId: number | null;
  reviewedAt: string;
  homeVisit: boolean;
  result: EligibilityResult;
  observations: string | null;
}

export interface OverdueReviewDto {
  recipientId: number;
  name: string;
  lastReviewedAt: string | null;
  dueDate: string;
}

// ---------- Referrals ----------
export interface ReferralDto {
  id: number;
  recipientId: number;
  recipientName: string;
  fromPastoralId: number;
  fromPastoralName: string;
  toPastoralId: number;
  toPastoralName: string;
  referredById: number | null;
  reason: string | null;
  status: ReferralStatus;
  createdAt: string;
  resolvedAt: string | null;
  fulfilledByServiceId: number | null;
}

// ---------- Reports ----------
export interface ReportCountsDto {
  uniqueRecipients: number;
  totalServices: number;
  unregisteredServices: number;
}

export interface PastoralMonthReportDto extends ReportCountsDto {
  pastoralId: number;
  pastoralName: string;
  year: number;
  month: number;
}

export interface OverallMonthReportDto extends ReportCountsDto {
  year: number;
  month: number;
  byPastoral: { pastoralId: number; pastoralName: string; counts: ReportCountsDto }[];
}

export interface AnnualReportDto extends ReportCountsDto {
  year: number;
  byPastoral: { pastoralId: number; pastoralName: string; counts: ReportCountsDto }[];
  byMonth: { month: number; counts: ReportCountsDto }[];
}

export type RiskCountsDto = Record<"BAIXO" | "MEDIO" | "ALTO" | "NAO_CLASSIFICADO", number>;

export interface RiskReportDto {
  year: number;
  month: number | null;
  overall: { uniqueRecipients: number; byRisk: RiskCountsDto };
  byPastoral: {
    pastoralId: number;
    pastoralName: string;
    uniqueRecipients: number;
    byRisk: RiskCountsDto;
  }[];
}

// ---------- WhatsApp ----------
export interface WhatsappLogEntryDto {
  _id?: string;
  recipientId?: number;
  recipientName?: string;
  phoneNumber?: string;
  type?: WhatsAppNotificationType;
  messageContent?: string;
  status?: string;
  errorMessage?: string;
  sentAt?: string;
  createdAt?: string;
}

export interface WhatsappOverviewDto {
  evolutionStatus: { state: string; connected: boolean };
  recentLogs: WhatsappLogEntryDto[] | null;
}

export interface WhatsappSendOutcomeDto {
  recipientId: number;
  recipientName: string;
  type: WhatsAppNotificationType;
}

export interface WhatsappBroadcastAcceptedDto {
  accepted: boolean;
  targeted: number;
  skippedNoConsent: number;
  skippedInvalidPhone: number;
}
