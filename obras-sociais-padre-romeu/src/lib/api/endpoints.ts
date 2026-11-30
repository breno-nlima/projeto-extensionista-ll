import { apiRequest, apiUploadBinary, buildQuery } from "./client";
import type { WhatsAppNotificationType } from "@/lib/whatsapp-types";
import type {
  AbsenceEvaluationDto,
  AbsenceJustificationDto,
  ActivityDto,
  ActorDto,
  AgentAccessLevel,
  AgentViewDto,
  AnnualReportDto,
  AuditLogDto,
  CreateRecipientOutcomeDto,
  DependentDto,
  DonationType,
  EligibilityResult,
  EligibilityReviewDto,
  EnrollmentDto,
  EnrollmentMode,
  FamilyViewDto,
  ImageStatusDto,
  OverallMonthReportDto,
  OverdueReviewDto,
  PastoralDto,
  PastoralMemberDto,
  PastoralMonthReportDto,
  PerformanceDto,
  RecipientViewDto,
  ReferralDto,
  RegisterServiceResultDto,
  RiskReportDto,
  ServiceDto,
  VulnerabilityRisk,
  WhatsappBroadcastAcceptedDto,
  WhatsappOverviewDto,
  WhatsappSendOutcomeDto,
} from "./types";

// 1. Autenticação
export const authApi = {
  me: () => apiRequest<ActorDto>("/api/auth/me"),
  login: (payload: { email: string; password: string }) =>
    apiRequest<ActorDto>("/api/auth/login", { method: "POST", body: payload }),
  logout: () => apiRequest<null>("/api/auth/logout", { method: "POST" }),
  forgotPassword: (email: string) =>
    apiRequest<null>("/api/auth/forgot-password", { method: "POST", body: { email } }),
  setPassword: (payload: { token: string; password: string }) =>
    apiRequest<{ userId: number }>("/api/auth/set-password", { method: "POST", body: payload }),
  changePassword: (payload: { currentPassword: string; newPassword: string }) =>
    apiRequest<{ userId: number }>("/api/auth/change-password", { method: "POST", body: payload }),
};

// 2. Agentes e Auditoria
export const agentsApi = {
  list: () => apiRequest<AgentViewDto[]>("/api/agents"),
  getById: (id: number) => apiRequest<AgentViewDto>(`/api/agents/${id}`),
  create: (payload: {
    name: string;
    cpf: string;
    birthDate?: string;
    phone?: string;
    email: string;
    address?: string;
    role?: string;
    joinDate?: string;
    areaOfWork?: string;
    accessLevel?: AgentAccessLevel;
  }) =>
    apiRequest<{ userId: number; inviteSent: boolean; inviteError?: string }>("/api/agents", {
      method: "POST",
      body: payload,
    }),
  update: (
    id: number,
    payload: {
      name?: string;
      phone?: string;
      email?: string;
      address?: string;
      role?: string;
      joinDate?: string;
      areaOfWork?: string;
      accessLevel?: AgentAccessLevel;
    }
  ) => apiRequest<{ userId: number }>(`/api/agents/${id}`, { method: "PATCH", body: payload }),
  delete: (id: number) => apiRequest<{ userId: number }>(`/api/agents/${id}`, { method: "DELETE" }),
  sendInvite: (id: number) => apiRequest<{ userId: number }>(`/api/agents/${id}/invite`, { method: "POST" }),
  auditLog: (id: number, query?: { limit?: number; before?: string }) =>
    apiRequest<AuditLogDto[]>(`/api/agents/${id}/audit-log${buildQuery(query ?? {})}`),
};

// 3. Pastorais e Membros
export const pastoralsApi = {
  list: () => apiRequest<PastoralDto[]>("/api/pastorals"),
  getById: (id: number) => apiRequest<PastoralDto>(`/api/pastorals/${id}`),
  create: (payload: {
    name: string;
    description?: string;
    areaOfWork?: string;
    coordinatorId: number;
    enrollmentMode?: EnrollmentMode;
    capacity?: number | null;
    absenceLimitMonths?: number;
    justificationPreventsLoss?: boolean;
    serviceLimitPerActivity?: number | null;
  }) => apiRequest<PastoralDto>("/api/pastorals", { method: "POST", body: payload }),
  update: (
    id: number,
    payload: {
      name?: string;
      description?: string;
      areaOfWork?: string;
      coordinatorId?: number;
      enrollmentMode?: EnrollmentMode;
      capacity?: number | null;
      absenceLimitMonths?: number;
      justificationPreventsLoss?: boolean;
      serviceLimitPerActivity?: number | null;
    }
  ) => apiRequest<PastoralDto>(`/api/pastorals/${id}`, { method: "PATCH", body: payload }),
  delete: (id: number) => apiRequest<{ id: number }>(`/api/pastorals/${id}`, { method: "DELETE" }),
  listMembers: (id: number, activeOnly = true) =>
    apiRequest<PastoralMemberDto[]>(`/api/pastorals/${id}/members${buildQuery({ activeOnly })}`),
  addMember: (id: number, payload: { agentId: number; roleInPastoral?: string; startDate: string }) =>
    apiRequest<PerformanceDto>(`/api/pastorals/${id}/members`, { method: "POST", body: payload }),
  removeMember: (id: number, agentId: number) =>
    apiRequest<PerformanceDto>(`/api/pastorals/${id}/members/${agentId}`, { method: "DELETE" }),
  listActivities: (id: number) => apiRequest<ActivityDto[]>(`/api/pastorals/${id}/activities`),
  listEnrollments: (id: number, status?: "ATIVO" | "EM_ESPERA" | "ENCERRADO") =>
    apiRequest<EnrollmentDto[]>(`/api/pastorals/${id}/enrollments${buildQuery({ status })}`),
  evaluateAbsences: (id: number) =>
    apiRequest<AbsenceEvaluationDto>(`/api/pastorals/${id}/evaluate-absences`, { method: "POST" }),
  listReferrals: (id: number) => apiRequest<ReferralDto[]>(`/api/pastorals/${id}/referrals`),
};

// 4. Famílias e Dependentes
export const familiesApi = {
  list: () => apiRequest<FamilyViewDto[]>("/api/families"),
  getById: (id: number) => apiRequest<FamilyViewDto>(`/api/families/${id}`),
  create: (payload: {
    responsibleName: string;
    address?: string;
    totalFamilyIncome?: number;
    memberCount?: number;
  }) => apiRequest<{ id: number }>("/api/families", { method: "POST", body: payload }),
  update: (
    id: number,
    payload: {
      responsibleName?: string;
      address?: string;
      totalFamilyIncome?: number;
      memberCount?: number;
    }
  ) => apiRequest<{ id: number }>(`/api/families/${id}`, { method: "PATCH", body: payload }),
  delete: (id: number) => apiRequest<{ id: number }>(`/api/families/${id}`, { method: "DELETE" }),
  listDependents: (id: number) => apiRequest<DependentDto[]>(`/api/families/${id}/dependents`),
};

export const dependentsApi = {
  getById: (id: number) => apiRequest<DependentDto>(`/api/dependents/${id}`),
  create: (payload: {
    familyId: number;
    name: string;
    birthDate?: string;
    relationship?: string;
    notes?: string;
  }) => apiRequest<DependentDto>("/api/dependents", { method: "POST", body: payload }),
  update: (
    id: number,
    payload: {
      name?: string;
      birthDate?: string;
      relationship?: string;
      notes?: string;
    }
  ) => apiRequest<DependentDto>(`/api/dependents/${id}`, { method: "PATCH", body: payload }),
  delete: (id: number) => apiRequest<{ id: number }>(`/api/dependents/${id}`, { method: "DELETE" }),
};

// 5. Beneficiários (Recipients)
export const recipientsApi = {
  list: () => apiRequest<RecipientViewDto[]>("/api/recipients"),
  getById: (id: number) => apiRequest<RecipientViewDto>(`/api/recipients/${id}`),
  create: (payload: {
    name: string;
    cpf?: string;
    birthDate?: string;
    phone?: string;
    email?: string;
    address?: string;
    familyId: number;
    vulnerabilityStatus?: string;
    vulnerabilityRisk?: VulnerabilityRisk;
    individualIncome?: number;
    notes?: string;
    confirmDuplicate?: boolean;
  }) => apiRequest<CreateRecipientOutcomeDto>("/api/recipients", { method: "POST", body: payload }),
  update: (
    id: number,
    payload: {
      name?: string;
      phone?: string;
      email?: string;
      address?: string;
      familyId?: number;
      vulnerabilityStatus?: string;
      vulnerabilityRisk?: VulnerabilityRisk;
      individualIncome?: number;
      notes?: string;
    }
  ) => apiRequest<{ userId: number }>(`/api/recipients/${id}`, { method: "PATCH", body: payload }),
  delete: (id: number) => apiRequest<{ userId: number }>(`/api/recipients/${id}`, { method: "DELETE" }),
  getPhotoUrl: (id: number) =>
    apiRequest<{ url: string; expiresInSeconds: number }>(`/api/recipients/${id}/photo`),
  uploadPhoto: (id: number, file: File) =>
    apiUploadBinary<{ recipientId: number }>(`/api/recipients/${id}/photo`, file),
  deletePhoto: (id: number) =>
    apiRequest<{ recipientId: number }>(`/api/recipients/${id}/photo`, { method: "DELETE" }),
  getImageAuthorization: (id: number) =>
    apiRequest<ImageStatusDto>(`/api/recipients/${id}/image-authorization`),
  setImageAuthorization: (id: number, payload: { authorizedBy: string; months?: number }) =>
    apiRequest<{ recipientId: number; expiresAt: string }>(`/api/recipients/${id}/image-authorization`, {
      method: "PUT",
      body: payload,
    }),
  revokeImageAuthorization: (id: number) =>
    apiRequest<{ recipientId: number }>(`/api/recipients/${id}/image-authorization`, { method: "DELETE" }),
  setWhatsappConsent: (id: number, consented: boolean) =>
    apiRequest<{ userId: number; whatsappConsentAt: string | null }>(
      `/api/recipients/${id}/whatsapp-consent`,
      { method: "PUT", body: { consented } }
    ),
  listEnrollments: (id: number) => apiRequest<EnrollmentDto[]>(`/api/recipients/${id}/enrollments`),
  listAttendances: (id: number) => apiRequest<ServiceDto[]>(`/api/recipients/${id}/attendances`),
  listEligibilityReviews: (id: number) =>
    apiRequest<EligibilityReviewDto[]>(`/api/recipients/${id}/eligibility-reviews`),
  listReferrals: (id: number) => apiRequest<ReferralDto[]>(`/api/recipients/${id}/referrals`),
};

// 6. Inscrições (Enrollments)
export const enrollmentsApi = {
  enroll: (payload: { recipientId: number; pastoralId: number }) =>
    apiRequest<EnrollmentDto>("/api/enrollments", { method: "POST", body: payload }),
  close: (id: number) => apiRequest<EnrollmentDto>(`/api/enrollments/${id}/close`, { method: "POST" }),
  justifyAbsence: (id: number, payload: { month: string; reason: string }) =>
    apiRequest<AbsenceJustificationDto>(`/api/enrollments/${id}/absences`, {
      method: "POST",
      body: payload,
    }),
};

// 7. Atividades
export const activitiesApi = {
  getById: (id: number) => apiRequest<ActivityDto>(`/api/activities/${id}`),
  create: (payload: {
    pastoralId: number;
    responsibleAgentId: number;
    activityType?: string;
    title: string;
    dateTime: string;
    location?: string;
  }) => apiRequest<ActivityDto>("/api/activities", { method: "POST", body: payload }),
  update: (
    id: number,
    payload: {
      responsibleAgentId?: number;
      activityType?: string;
      title?: string;
      dateTime?: string;
      location?: string;
    }
  ) => apiRequest<ActivityDto>(`/api/activities/${id}`, { method: "PATCH", body: payload }),
  delete: (id: number) => apiRequest<{ id: number }>(`/api/activities/${id}`, { method: "DELETE" }),
  confirmDate: (id: number) =>
    apiRequest<ActivityDto>(`/api/activities/${id}/confirm-date`, { method: "POST" }),
  listAttendances: (id: number) => apiRequest<ServiceDto[]>(`/api/activities/${id}/attendances`),
};

// 8. Atendimentos (Attendances)
export const attendancesApi = {
  register: (payload: {
    activityId: number;
    recipientId?: number;
    serviceDate: string;
    notes?: string;
  }) => apiRequest<RegisterServiceResultDto>("/api/attendances", { method: "POST", body: payload }),
  confirmDelivery: (id: number) =>
    apiRequest<ServiceDto>(`/api/attendances/${id}/confirm-delivery`, { method: "POST" }),
  regularize: (id: number, recipientId: number) =>
    apiRequest<RegisterServiceResultDto>(`/api/attendances/${id}/regularize`, {
      method: "POST",
      body: { recipientId },
    }),
};

// 9. Revisões de Elegibilidade
export const reviewsApi = {
  register: (payload: {
    recipientId: number;
    reviewedAt: string;
    homeVisit: boolean;
    result: EligibilityResult;
    observations?: string;
  }) => apiRequest<EligibilityReviewDto>("/api/eligibility-reviews", { method: "POST", body: payload }),
  listOverdue: () => apiRequest<OverdueReviewDto[]>("/api/eligibility-reviews/overdue"),
};

// 10. Encaminhamentos (Referrals)
export const referralsApi = {
  create: (payload: {
    recipientId: number;
    fromPastoralId: number;
    toPastoralId: number;
    reason?: string;
  }) => apiRequest<ReferralDto>("/api/referrals", { method: "POST", body: payload }),
  cancel: (id: number) => apiRequest<ReferralDto>(`/api/referrals/${id}/cancel`, { method: "POST" }),
};

// 11. Relatórios
export const reportsApi = {
  overall: (year: number, month: number) =>
    apiRequest<OverallMonthReportDto>(`/api/reports/overall${buildQuery({ year, month })}`),
  annual: (year: number) =>
    apiRequest<AnnualReportDto>(`/api/reports/annual${buildQuery({ year })}`),
  pastoralMonthly: (pastoralId: number, year: number, month: number) =>
    apiRequest<PastoralMonthReportDto>(
      `/api/reports/pastorals/${pastoralId}${buildQuery({ year, month })}`
    ),
  risk: (query: { year: number; month?: number; pastoralId?: number }) =>
    apiRequest<RiskReportDto>(`/api/reports/risk${buildQuery(query)}`),
};

// 12. WhatsApp
export const whatsappApi = {
  overview: (recipientId?: number) =>
    apiRequest<WhatsappOverviewDto>(`/api/whatsapp/notify${buildQuery({ recipientId })}`),
  notifyDonation: (payload: {
    recipientId: number;
    donationType: DonationType;
    pickupDate: string;
    location?: string;
    instructions?: string;
  }) =>
    apiRequest<WhatsappSendOutcomeDto>("/api/whatsapp/notify", {
      method: "POST",
      body: { action: "donation", ...payload },
    }),
  notifyAppointment: (payload: {
    recipientId: number;
    specialty: string;
    dateTime: string;
    doctorName?: string;
    location?: string;
  }) =>
    apiRequest<WhatsappSendOutcomeDto>("/api/whatsapp/notify", {
      method: "POST",
      body: { action: "appointment", ...payload },
    }),
  sendCustom: (payload: {
    recipientId: number;
    message: string;
    type?: WhatsAppNotificationType;
  }) =>
    apiRequest<WhatsappSendOutcomeDto>("/api/whatsapp/notify", {
      method: "POST",
      body: { action: "custom", ...payload },
    }),
  broadcast: (payload: {
    message: string;
    type: WhatsAppNotificationType;
    filterVulnerabilityRisk?: VulnerabilityRisk;
  }) =>
    apiRequest<WhatsappBroadcastAcceptedDto>("/api/whatsapp/notify", {
      method: "POST",
      body: { action: "broadcast", ...payload },
    }),
};
