"use client";

import React, { useEffect, useState } from "react";
import { ArrowRightLeft, ClipboardList, Plus, XCircle } from "lucide-react";
import { pastoralsApi, recipientsApi, referralsApi, reviewsApi } from "@/lib/api/endpoints";
import type {
  EligibilityResult,
  OverdueReviewDto,
  PastoralDto,
  RecipientViewDto,
  ReferralDto,
} from "@/lib/api/types";
import {
  REFERRAL_STATUS_LABELS,
  errorMessage,
  formatDate,
  todayDateInput,
} from "@/lib/api/format";
import {
  Badge,
  Banner,
  EmptyState,
  LoadingState,
  Modal,
  SectionHeader,
  inputClass,
  labelClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./ui";

export default function ReviewsReferralsSection() {
  const [overdue, setOverdue] = useState<OverdueReviewDto[]>([]);
  const [pastorals, setPastorals] = useState<PastoralDto[]>([]);
  const [recipients, setRecipients] = useState<RecipientViewDto[]>([]);
  const [selectedPastoralId, setSelectedPastoralId] = useState<number | null>(null);
  const [referrals, setReferrals] = useState<ReferralDto[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Revisão
  const [reviewModal, setReviewModal] = useState(false);
  const [revRecipientId, setRevRecipientId] = useState("");
  const [revDate, setRevDate] = useState(todayDateInput());
  const [revHomeVisit, setRevHomeVisit] = useState(false);
  const [revResult, setRevResult] = useState<EligibilityResult>("ELEGIVEL");
  const [revObs, setRevObs] = useState("");

  // Modal Encaminhamento
  const [refModal, setRefModal] = useState(false);
  const [refRecipientId, setRefRecipientId] = useState("");
  const [refFromId, setRefFromId] = useState("");
  const [refToId, setRefToId] = useState("");
  const [refReason, setRefReason] = useState("");

  const [saving, setSaving] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, pList, rList] = await Promise.all([
        reviewsApi.listOverdue(),
        pastoralsApi.list(),
        recipientsApi.list(),
      ]);
      setOverdue(ov);
      setPastorals(pList);
      setRecipients(rList);
      if (pList.length > 0 && !selectedPastoralId) {
        setSelectedPastoralId(pList[0].id);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadReferrals = async (pastoralId: number) => {
    try {
      setReferrals(await pastoralsApi.listReferrals(pastoralId));
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedPastoralId) loadReferrals(selectedPastoralId);
  }, [selectedPastoralId]);

  const openReviewFor = (recipientId?: number) => {
    setRevRecipientId(recipientId ? String(recipientId) : "");
    setRevDate(todayDateInput());
    setRevHomeVisit(false);
    setRevResult("ELEGIVEL");
    setRevObs("");
    setReviewModal(true);
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      await reviewsApi.register({
        recipientId: Number(revRecipientId),
        reviewedAt: revDate,
        homeVisit: revHomeVisit,
        result: revResult,
        observations: revObs.trim() || undefined,
      });
      setFeedback("Revisão de elegibilidade registrada com sucesso.");
      setReviewModal(false);
      await loadAll();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCreateReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      await referralsApi.create({
        recipientId: Number(refRecipientId),
        fromPastoralId: Number(refFromId),
        toPastoralId: Number(refToId),
        reason: refReason.trim() || undefined,
      });
      setFeedback("Encaminhamento registrado com sucesso.");
      setRefModal(false);
      setRefReason("");
      if (selectedPastoralId) await loadReferrals(selectedPastoralId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCancelReferral = async (id: number) => {
    if (!confirm("Deseja cancelar este encaminhamento?")) return;
    setError(null);
    try {
      await referralsApi.cancel(id);
      setFeedback("Encaminhamento cancelado.");
      if (selectedPastoralId) await loadReferrals(selectedPastoralId);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div>
      <SectionHeader
        title="Revisões de Elegibilidade e Encaminhamentos"
        subtitle="Acompanhamento de reavaliações anuais (RN15) e encaminhamentos entre pastorais (RN17)"
        actions={
          <>
            <button type="button" onClick={() => openReviewFor()} className={primaryBtnClass}>
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Registrar Revisão</span>
            </button>
            <button type="button" onClick={() => setRefModal(true)} className={secondaryBtnClass}>
              <Plus className="w-3.5 h-3.5" />
              <span>Novo Encaminhamento</span>
            </button>
          </>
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

      {loading ? (
        <LoadingState label="Carregando revisões e encaminhamentos..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <h2 className="text-base font-bold text-[#1a2d5a] mb-1">
              Revisões Anuais Vencidas ({overdue.length})
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Ordenadas das mais atrasadas para as mais recentes
            </p>
            {overdue.length === 0 ? (
              <EmptyState title="Tudo em dia!" description="Nenhum beneficiário com revisão vencida." />
            ) : (
              <div className="space-y-2.5">
                {overdue.map((item) => (
                  <div key={item.recipientId} className="p-3.5 rounded-xl bg-amber-50/60 border border-amber-200 flex items-center justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-600">
                        Última: {item.lastReviewedAt ? formatDate(item.lastReviewedAt) : "Nunca"} • Venc.: {formatDate(item.dueDate)}
                      </p>
                    </div>
                    <button type="button" onClick={() => openReviewFor(item.recipientId)} className={primaryBtnClass}>
                      Revisar
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-bold text-[#1a2d5a] flex items-center gap-2">
                  <ArrowRightLeft className="w-4 h-4" />
                  <span>Encaminhamentos Pendentes</span>
                </h2>
                <p className="text-xs text-slate-500">Por pastoral de destino</p>
              </div>
              <select
                value={selectedPastoralId ?? ""}
                onChange={(e) => setSelectedPastoralId(Number(e.target.value))}
                className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
              >
                {pastorals.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            {referrals.length === 0 ? (
              <EmptyState title="Sem encaminhamentos pendentes" description="Os encaminhamentos são baixados automaticamente ao registrar atendimento." />
            ) : (
              <div className="space-y-2.5">
                {referrals.map((ref) => (
                  <div key={ref.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-bold text-slate-800">{ref.recipientName}</p>
                      <p className="text-xs text-slate-500">
                        {ref.fromPastoralName} → <strong>{ref.toPastoralName}</strong> ({formatDate(ref.createdAt)})
                      </p>
                      {ref.reason && <p className="text-xs text-slate-600 mt-1">{ref.reason}</p>}
                      <div className="mt-1.5">
                        <Badge tone="amber">{REFERRAL_STATUS_LABELS[ref.status]}</Badge>
                      </div>
                    </div>
                    {ref.status === "PENDENTE" && (
                      <button type="button" onClick={() => handleCancelReferral(ref.id)} className={secondaryBtnClass}>
                        <XCircle className="w-3.5 h-3.5 text-rose-600" />
                        <span>Cancelar</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      <Modal open={reviewModal} title="Registrar Revisão de Elegibilidade" onClose={() => setReviewModal(false)}>
        <form onSubmit={handleSaveReview} className="space-y-3.5">
          <div>
            <label className={labelClass}>Beneficiário *</label>
            <select required value={revRecipientId} onChange={(e) => setRevRecipientId(e.target.value)} className={inputClass}>
              <option value="">Selecione...</option>
              {recipients.map((r) => (
                <option key={r.data.userId} value={r.data.userId}>
                  #{r.data.userId} — {r.visibility === "FULL" ? r.data.user.name : r.data.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Data da Revisão *</label>
              <input type="date" required value={revDate} onChange={(e) => setRevDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Resultado *</label>
              <select value={revResult} onChange={(e) => setRevResult(e.target.value as EligibilityResult)} className={inputClass}>
                <option value="ELEGIVEL">Elegível</option>
                <option value="PENDENTE">Pendente</option>
                <option value="INELEGIVEL">Inelegível</option>
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input type="checkbox" checked={revHomeVisit} onChange={(e) => setRevHomeVisit(e.target.checked)} />
            <span>Houve visita domiciliar</span>
          </label>
          <div>
            <label className={labelClass}>
              Observações {revResult === "INELEGIVEL" ? "*" : "(opcional)"}
            </label>
            <textarea
              rows={3}
              required={revResult === "INELEGIVEL"}
              value={revObs}
              onChange={(e) => setRevObs(e.target.value)}
              placeholder="Obrigatório quando o resultado for Inelegível"
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setReviewModal(false)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>Salvar Revisão</button>
          </div>
        </form>
      </Modal>

      <Modal open={refModal} title="Novo Encaminhamento entre Pastorais" onClose={() => setRefModal(false)}>
        <form onSubmit={handleCreateReferral} className="space-y-3.5">
          <div>
            <label className={labelClass}>Beneficiário *</label>
            <select required value={refRecipientId} onChange={(e) => setRefRecipientId(e.target.value)} className={inputClass}>
              <option value="">Selecione...</option>
              {recipients.map((r) => (
                <option key={r.data.userId} value={r.data.userId}>
                  #{r.data.userId} — {r.visibility === "FULL" ? r.data.user.name : r.data.name}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Pastoral de Origem *</label>
              <select required value={refFromId} onChange={(e) => setRefFromId(e.target.value)} className={inputClass}>
                <option value="">Selecione...</option>
                {pastorals.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Pastoral de Destino *</label>
              <select required value={refToId} onChange={(e) => setRefToId(e.target.value)} className={inputClass}>
                <option value="">Selecione...</option>
                {pastorals.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
            </div>
          </div>
          <div>
            <label className={labelClass}>Motivo / Observação</label>
            <textarea rows={3} value={refReason} onChange={(e) => setRefReason(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setRefModal(false)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>Criar Encaminhamento</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
