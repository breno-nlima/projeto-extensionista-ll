import { ApiError } from "./client";
import type {
  AgentAccessLevel,
  DonationType,
  EligibilityResult,
  EnrollmentMode,
  EnrollmentStatus,
  ReferralStatus,
  ServiceStatus,
  VulnerabilityRisk,
} from "./types";
import type { WhatsAppNotificationType } from "@/lib/whatsapp-types";

export function errorMessage(err: unknown): string {
  if (err instanceof ApiError) return err.formattedMessage;
  if (err instanceof Error) return err.message;
  return "Ocorreu um erro inesperado.";
}

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(d);
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(d);
}

export function formatCurrency(value: number | null | undefined): string {
  if (value === null || value === undefined) return "—";
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(value);
}

/**
 * Converte o valor de <input type="datetime-local"> ("YYYY-MM-DDTHH:mm")
 * para ISO 8601 com fuso horário explícito exigido pelo Zod (z.iso.datetime({ offset: true })).
 */
export function localDateTimeToOffsetIso(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  const pad = (n: number) => String(Math.floor(Math.abs(n))).padStart(2, "0");
  const tzOffsetMin = -date.getTimezoneOffset();
  const sign = tzOffsetMin >= 0 ? "+" : "-";
  const offsetHours = pad(tzOffsetMin / 60);
  const offsetMins = pad(tzOffsetMin % 60);
  const yyyy = date.getFullYear();
  const mm = pad(date.getMonth() + 1);
  const dd = pad(date.getDate());
  const hh = pad(date.getHours());
  const mi = pad(date.getMinutes());
  const ss = pad(date.getSeconds());
  return `${yyyy}-${mm}-${dd}T${hh}:${mi}:${ss}${sign}${offsetHours}:${offsetMins}`;
}

export function isoToLocalDateTimeInput(iso: string | null | undefined): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function todayDateInput(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function nowDateTimeLocalInput(): string {
  return isoToLocalDateTimeInput(new Date().toISOString());
}

export const ACCESS_LEVEL_LABELS: Record<AgentAccessLevel, string> = {
  AGENTE: "Agente Pastoral",
  COORDENADOR: "Coordenador",
  EQUIPE_MEDICA: "Equipe Médica",
};

export const ENROLLMENT_MODE_LABELS: Record<EnrollmentMode, string> = {
  CONTINUOUS: "Contínuo",
  ANNUAL: "Ciclo Anual",
  FREE_DEMAND: "Demanda Livre",
  MONTHLY_QUOTA: "Cota Mensal",
};

export const ENROLLMENT_STATUS_LABELS: Record<EnrollmentStatus, string> = {
  ATIVO: "Ativo",
  EM_ESPERA: "Fila de Espera",
  SUSPENSO: "Suspenso",
  ENCERRADO: "Encerrado",
};

export const SERVICE_STATUS_LABELS: Record<ServiceStatus, string> = {
  CONFIRMADO: "Confirmado",
  PENDENTE: "Pendente",
  ANONIMO: "Anônimo",
};

export const RISK_LABELS: Record<VulnerabilityRisk, string> = {
  BAIXO: "Baixo",
  MEDIO: "Médio",
  ALTO: "Alto",
};

export const ELIGIBILITY_LABELS: Record<EligibilityResult, string> = {
  ELEGIVEL: "Elegível",
  INELEGIVEL: "Inelegível",
  PENDENTE: "Pendente",
};

export const REFERRAL_STATUS_LABELS: Record<ReferralStatus, string> = {
  PENDENTE: "Pendente",
  ATENDIDO: "Atendido",
  CANCELADO: "Cancelado",
};

export const DONATION_TYPE_LABELS: Record<DonationType, string> = {
  CESTA_BASICA: "Cesta Básica",
  PAO_E_SOPA: "Pão e Sopa",
  ROUPAS_E_ENXOVAL: "Roupas e Enxoval",
  OUTROS: "Outros",
};

export const WHATSAPP_TYPE_LABELS: Record<WhatsAppNotificationType, string> = {
  DOACAO_CESTA_BASICA: "Doação - Cesta Básica",
  DOACAO_PAO_SOPA: "Doação - Pão e Sopa",
  DOACAO_ROUPAS_ITENS: "Doação - Roupas/Itens",
  AGENDAMENTO_AMBULATORIO: "Agendamento Ambulatório",
  CURSO_CAPACITACAO: "Curso de Capacitação",
  COMUNICADO_GERAL: "Comunicado Geral",
};
