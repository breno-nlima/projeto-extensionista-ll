"use client";

import React, { useEffect, useState } from "react";
import { Megaphone, RefreshCw, Send, Wifi, WifiOff } from "lucide-react";
import { recipientsApi, whatsappApi } from "@/lib/api/endpoints";
import { NOTIFICATION_TYPES, type WhatsAppNotificationType } from "@/lib/whatsapp-types";
import type {
  ActorDto,
  DonationType,
  RecipientViewDto,
  VulnerabilityRisk,
  WhatsappOverviewDto,
} from "@/lib/api/types";
import {
  DONATION_TYPE_LABELS,
  WHATSAPP_TYPE_LABELS,
  errorMessage,
  formatDateTime,
} from "@/lib/api/format";
import {
  Badge,
  Banner,
  EmptyState,
  LoadingState,
  SectionHeader,
  inputClass,
  labelClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./ui";

type ActionTab = "donation" | "appointment" | "custom" | "broadcast";

export default function WhatsappSection({ actor }: { actor: ActorDto }) {
  const isCoordinator = actor.accessLevel === "COORDENADOR";

  const [overview, setOverview] = useState<WhatsappOverviewDto | null>(null);
  const [recipients, setRecipients] = useState<RecipientViewDto[]>([]);
  const [logRecipientFilter, setLogRecipientFilter] = useState<string>("");
  const [actionTab, setActionTab] = useState<ActionTab>("donation");

  // Comum
  const [recipientId, setRecipientId] = useState("");
  // Doação
  const [donationType, setDonationType] = useState<DonationType>("CESTA_BASICA");
  const [pickupDate, setPickupDate] = useState("");
  const [location, setLocation] = useState("");
  const [instructions, setInstructions] = useState("");
  // Consulta
  const [specialty, setSpecialty] = useState("");
  const [dateTime, setDateTime] = useState("");
  const [doctorName, setDoctorName] = useState("");
  const [apptLocation, setApptLocation] = useState("Ambulatório Santa Luzia");
  // Livre & Broadcast
  const [message, setMessage] = useState("");
  const [msgType, setMsgType] = useState<WhatsAppNotificationType>("COMUNICADO_GERAL");
  const [riskFilter, setRiskFilter] = useState<"" | VulnerabilityRisk>("");

  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const loadOverview = async (filterId?: number) => {
    setLoading(true);
    setError(null);
    try {
      const [ov, rList] = await Promise.all([
        whatsappApi.overview(filterId),
        recipients.length ? Promise.resolve(recipients) : recipientsApi.list(),
      ]);
      setOverview(ov);
      if (!recipients.length) setRecipients(rList);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOverview();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    setFeedback(null);
    try {
      if (actionTab === "donation") {
        const res = await whatsappApi.notifyDonation({
          recipientId: Number(recipientId),
          donationType,
          pickupDate: pickupDate.trim(),
          location: location.trim() || undefined,
          instructions: instructions.trim() || undefined,
        });
        setFeedback(`Aviso de doação enviado para ${res.recipientName}.`);
      } else if (actionTab === "appointment") {
        const res = await whatsappApi.notifyAppointment({
          recipientId: Number(recipientId),
          specialty: specialty.trim(),
          dateTime: dateTime.trim(),
          doctorName: doctorName.trim() || undefined,
          location: apptLocation.trim() || undefined,
        });
        setFeedback(`Aviso de consulta enviado para ${res.recipientName}.`);
      } else if (actionTab === "custom") {
        const res = await whatsappApi.sendCustom({
          recipientId: Number(recipientId),
          message: message.trim(),
          type: msgType,
        });
        setFeedback(`Mensagem enviada para ${res.recipientName}.`);
        setMessage("");
      } else if (actionTab === "broadcast" && isCoordinator) {
        const res = await whatsappApi.broadcast({
          message: message.trim(),
          type: msgType,
          filterVulnerabilityRisk: riskFilter || undefined,
        });
        setFeedback(
          `Comunicado aceito em segundo plano! Alvos: ${res.targeted} (ignorados sem consentimento: ${res.skippedNoConsent}, celular inválido: ${res.skippedInvalidPhone}).`
        );
        setMessage("");
      }
      await loadOverview(logRecipientFilter ? Number(logRecipientFilter) : undefined);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Notificações WhatsApp"
        subtitle="Envio individual de avisos (doações, consultas, recados) e comunicados em massa (RN18)"
        actions={
          <button
            type="button"
            onClick={() => loadOverview(logRecipientFilter ? Number(logRecipientFilter) : undefined)}
            className={secondaryBtnClass}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Atualizar Status</span>
          </button>
        }
      />

      {error && (
        <div className="mb-4">
          <Banner type="error" message={error} onClose={() => setError(null)} />
        </div>
      )}
      {feedback && (
        <div className="mb-4">
          <Banner type="success" message={feedback} onClose={() => setFeedback(null)} />
        </div>
      )}

      {overview && (
        <div className="mb-6 p-4 bg-white rounded-2xl border border-slate-200 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            {overview.evolutionStatus.connected ? (
              <Wifi className="w-5 h-5 text-emerald-600" />
            ) : (
              <WifiOff className="w-5 h-5 text-amber-600" />
            )}
            <div>
              <p className="text-sm font-bold text-slate-800">Integração WhatsApp (Evolution API)</p>
              <p className="text-xs text-slate-500">Estado atual: {overview.evolutionStatus.state}</p>
            </div>
          </div>
          <Badge tone={overview.evolutionStatus.connected ? "emerald" : "amber"}>
            {overview.evolutionStatus.connected ? "Conectado" : "Desconectado / Console"}
          </Badge>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex flex-wrap gap-2 mb-5">
            {(
              [
                ["donation", "Doação"],
                ["appointment", "Ambulatório"],
                ["custom", "Mensagem Livre"],
                ...(isCoordinator ? [["broadcast", "Comunicado em Massa"]] : []),
              ] as [ActionTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActionTab(key)}
                className={actionTab === key ? primaryBtnClass : secondaryBtnClass}
              >
                {key === "broadcast" && <Megaphone className="w-3.5 h-3.5" />}
                <span>{label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSend} className="space-y-3.5">
            {actionTab !== "broadcast" && (
              <div>
                <label className={labelClass}>Beneficiário (com consentimento WhatsApp) *</label>
                <select required value={recipientId} onChange={(e) => setRecipientId(e.target.value)} className={inputClass}>
                  <option value="">Selecione...</option>
                  {recipients.map((r) => (
                    <option key={r.data.userId} value={r.data.userId}>
                      #{r.data.userId} — {r.visibility === "FULL" ? r.data.user.name : r.data.name}{" "}
                      {r.data.whatsappConsentAt ? "✓" : "(sem consentimento)"}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {actionTab === "donation" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Tipo de Doação *</label>
                    <select value={donationType} onChange={(e) => setDonationType(e.target.value as DonationType)} className={inputClass}>
                      {(Object.keys(DONATION_TYPE_LABELS) as DonationType[]).map((k) => (
                        <option key={k} value={k}>{DONATION_TYPE_LABELS[k]}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className={labelClass}>Data/Horário de Retirada *</label>
                    <input
                      type="text"
                      required
                      minLength={3}
                      value={pickupDate}
                      onChange={(e) => setPickupDate(e.target.value)}
                      placeholder="Ex.: Amanhã, 9h às 12h"
                      className={inputClass}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelClass}>Local de Retirada</label>
                  <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Sede — Rua Conde de Irajá, 1052" className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Instruções adicionais</label>
                  <textarea rows={2} value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="Ex.: Trazer documento com foto" className={inputClass} />
                </div>
              </>
            )}

            {actionTab === "appointment" && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Especialidade *</label>
                    <input type="text" required minLength={2} value={specialty} onChange={(e) => setSpecialty(e.target.value)} placeholder="Ex.: Clínica Geral" className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Data e Horário *</label>
                    <input type="text" required minLength={3} value={dateTime} onChange={(e) => setDateTime(e.target.value)} placeholder="Ex.: 12/12 às 14h" className={inputClass} />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Profissional</label>
                    <input type="text" value={doctorName} onChange={(e) => setDoctorName(e.target.value)} placeholder="Dr(a)..." className={inputClass} />
                  </div>
                  <div>
                    <label className={labelClass}>Local</label>
                    <input type="text" value={apptLocation} onChange={(e) => setApptLocation(e.target.value)} className={inputClass} />
                  </div>
                </div>
              </>
            )}

            {(actionTab === "custom" || actionTab === "broadcast") && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className={labelClass}>Categoria</label>
                    <select value={msgType} onChange={(e) => setMsgType(e.target.value as WhatsAppNotificationType)} className={inputClass}>
                      {NOTIFICATION_TYPES.map((t) => (
                        <option key={t} value={t}>{WHATSAPP_TYPE_LABELS[t]}</option>
                      ))}
                    </select>
                  </div>
                  {actionTab === "broadcast" && (
                    <div>
                      <label className={labelClass}>Filtro de Risco (opcional)</label>
                      <select value={riskFilter} onChange={(e) => setRiskFilter(e.target.value as "" | VulnerabilityRisk)} className={inputClass}>
                        <option value="">Todos os elegíveis</option>
                        <option value="ALTO">Apenas Risco Alto</option>
                        <option value="MEDIO">Apenas Risco Médio</option>
                        <option value="BAIXO">Apenas Risco Baixo</option>
                      </select>
                    </div>
                  )}
                </div>
                <div>
                  <label className={labelClass}>Mensagem *</label>
                  <textarea
                    rows={4}
                    required
                    minLength={actionTab === "broadcast" ? 5 : 2}
                    maxLength={1000}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Escreva o aviso para o(s) beneficiário(s)..."
                    className={inputClass}
                  />
                </div>
              </>
            )}

            <button type="submit" disabled={sending} className={primaryBtnClass}>
              <Send className="w-3.5 h-3.5" />
              <span>{sending ? "Enviando..." : actionTab === "broadcast" ? "Disparar Comunicado" : "Enviar Mensagem"}</span>
            </button>
          </form>
        </div>

        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-bold text-[#1a2d5a]">Histórico de Envios</h2>
              <p className="text-xs text-slate-500">Visível apenas para coordenadores (LGPD)</p>
            </div>
            {isCoordinator && (
              <select
                value={logRecipientFilter}
                onChange={(e) => {
                  const val = e.target.value;
                  setLogRecipientFilter(val);
                  loadOverview(val ? Number(val) : undefined);
                }}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
              >
                <option value="">Últimos 20 envios (todos)</option>
                {recipients.map((r) => (
                  <option key={r.data.userId} value={r.data.userId}>
                    {r.visibility === "FULL" ? r.data.user.name : r.data.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          {loading ? (
            <LoadingState label="Carregando histórico..." />
          ) : !isCoordinator || overview?.recentLogs === null ? (
            <EmptyState
              title="Histórico restrito à coordenação"
              description="Por privacidade de telefone e conteúdo das mensagens, apenas coordenadores consultam o histórico."
            />
          ) : (overview?.recentLogs?.length ?? 0) === 0 ? (
            <EmptyState title="Nenhum envio registrado" />
          ) : (
            <div className="space-y-2.5 max-h-[520px] overflow-y-auto pr-1">
              {overview!.recentLogs!.map((log, idx) => (
                <div key={log._id ?? idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-800">{log.recipientName ?? `Beneficiário #${log.recipientId}`}</span>
                    <Badge tone={log.status === "SENT" ? "emerald" : log.status === "FAILED" ? "rose" : "amber"}>
                      {log.status ?? "—"}
                    </Badge>
                  </div>
                  <p className="text-slate-500">
                    {log.type ? WHATSAPP_TYPE_LABELS[log.type] : ""} • {formatDateTime(log.sentAt ?? log.createdAt)}
                  </p>
                  {log.messageContent && <p className="text-slate-700 whitespace-pre-line">{log.messageContent}</p>}
                  {log.errorMessage && <p className="text-rose-600">Erro: {log.errorMessage}</p>}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
