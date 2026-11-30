"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Edit2,
  Plus,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  XCircle,
} from "lucide-react";
import {
  agentsApi,
  enrollmentsApi,
  pastoralsApi,
  recipientsApi,
  referralsApi,
} from "@/lib/api/endpoints";
import type {
  ActorDto,
  AgentViewDto,
  EnrollmentDto,
  EnrollmentMode,
  PastoralDto,
  PastoralMemberDto,
  RecipientViewDto,
  ReferralDto,
} from "@/lib/api/types";
import {
  ENROLLMENT_MODE_LABELS,
  ENROLLMENT_STATUS_LABELS,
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
  dangerBtnClass,
  inputClass,
  labelClass,
  primaryBtnClass,
  secondaryBtnClass,
} from "./ui";

type SubTab = "enrollments" | "members" | "referrals";

export default function PastoralsSection({ actor }: { actor: ActorDto }) {
  const isCoordinator = actor.accessLevel === "COORDENADOR";

  const [pastorals, setPastorals] = useState<PastoralDto[]>([]);
  const [agents, setAgents] = useState<AgentViewDto[]>([]);
  const [recipients, setRecipients] = useState<RecipientViewDto[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [subTab, setSubTab] = useState<SubTab>("enrollments");

  const [enrollments, setEnrollments] = useState<EnrollmentDto[]>([]);
  const [enrollmentStatusFilter, setEnrollmentStatusFilter] = useState<"" | "ATIVO" | "EM_ESPERA" | "ENCERRADO">("");
  const [members, setMembers] = useState<PastoralMemberDto[]>([]);
  const [activeMembersOnly, setActiveMembersOnly] = useState(true);
  const [referrals, setReferrals] = useState<ReferralDto[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingSub, setLoadingSub] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Pastoral CRUD
  const [pastoralModal, setPastoralModal] = useState(false);
  const [editingPastoralId, setEditingPastoralId] = useState<number | null>(null);
  const [pName, setPName] = useState("");
  const [pDescription, setPDescription] = useState("");
  const [pArea, setPArea] = useState("");
  const [pCoordinatorId, setPCoordinatorId] = useState("");
  const [pMode, setPMode] = useState<EnrollmentMode>("CONTINUOUS");
  const [pCapacity, setPCapacity] = useState("");
  const [pAbsenceLimit, setPAbsenceLimit] = useState("3");
  const [pJustifyPrevents, setPJustifyPrevents] = useState(true);
  const [pServiceLimit, setPServiceLimit] = useState("");

  // Modal Adicionar Membro
  const [memberModal, setMemberModal] = useState(false);
  const [mAgentId, setMAgentId] = useState("");
  const [mRole, setMRole] = useState("");
  const [mStartDate, setMStartDate] = useState(todayDateInput());

  // Modal Nova Inscrição
  const [enrollModal, setEnrollModal] = useState(false);
  const [enrollRecipientId, setEnrollRecipientId] = useState("");

  // Modal Justificar Falta
  const [justifyModal, setJustifyModal] = useState<EnrollmentDto | null>(null);
  const [justifyMonth, setJustifyMonth] = useState(new Date().toISOString().slice(0, 7));
  const [justifyReason, setJustifyReason] = useState("");

  const [saving, setSaving] = useState(false);

  const recipientNameById = (id: number) => {
    const found = recipients.find((r) => r.data.userId === id);
    if (!found) return `Beneficiário #${id}`;
    return found.visibility === "FULL" ? found.data.user.name : found.data.name;
  };

  const agentName = (view: AgentViewDto) =>
    view.visibility === "FULL" ? view.data.user.name : view.data.name;

  const loadBase = async () => {
    setLoading(true);
    setError(null);
    try {
      const [pList, aList, rList] = await Promise.all([
        pastoralsApi.list(),
        agentsApi.list(),
        recipientsApi.list(),
      ]);
      setPastorals(pList);
      setAgents(aList);
      setRecipients(rList);
      if (pList.length > 0 && !selectedId) {
        setSelectedId(pList[0].id);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadSubData = async (pastoralId: number, tab: SubTab) => {
    setLoadingSub(true);
    setError(null);
    try {
      if (tab === "enrollments") {
        setEnrollments(
          await pastoralsApi.listEnrollments(pastoralId, enrollmentStatusFilter || undefined)
        );
      } else if (tab === "members" && isCoordinator) {
        setMembers(await pastoralsApi.listMembers(pastoralId, activeMembersOnly));
      } else if (tab === "referrals") {
        setReferrals(await pastoralsApi.listReferrals(pastoralId));
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingSub(false);
    }
  };

  useEffect(() => {
    loadBase();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedId) loadSubData(selectedId, subTab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, subTab, enrollmentStatusFilter, activeMembersOnly]);

  const selectedPastoral = pastorals.find((p) => p.id === selectedId) ?? null;

  const openCreatePastoral = () => {
    setEditingPastoralId(null);
    setPName("");
    setPDescription("");
    setPArea("");
    setPCoordinatorId(String(actor.userId));
    setPMode("CONTINUOUS");
    setPCapacity("");
    setPAbsenceLimit("3");
    setPJustifyPrevents(true);
    setPServiceLimit("");
    setPastoralModal(true);
  };

  const openEditPastoral = async (id: number) => {
    setError(null);
    try {
      const p = await pastoralsApi.getById(id);
      setEditingPastoralId(p.id);
      setPName(p.name);
      setPDescription(p.description ?? "");
      setPArea(p.areaOfWork ?? "");
      setPCoordinatorId(String(p.coordinatorId));
      setPMode(p.enrollmentMode);
      setPCapacity(p.capacity !== null ? String(p.capacity) : "");
      setPAbsenceLimit(String(p.absenceLimitMonths));
      setPJustifyPrevents(p.justificationPreventsLoss);
      setPServiceLimit(p.serviceLimitPerActivity !== null ? String(p.serviceLimitPerActivity) : "");
      setPastoralModal(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleSavePastoral = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const payload = {
        name: pName.trim(),
        description: pDescription.trim() || undefined,
        areaOfWork: pArea.trim() || undefined,
        coordinatorId: Number(pCoordinatorId),
        ...(isCoordinator
          ? {
              enrollmentMode: pMode,
              capacity: pCapacity !== "" ? Number(pCapacity) : editingPastoralId ? null : undefined,
              absenceLimitMonths: Number(pAbsenceLimit) || 3,
              justificationPreventsLoss: pJustifyPrevents,
              serviceLimitPerActivity:
                pServiceLimit !== "" ? Number(pServiceLimit) : editingPastoralId ? null : undefined,
            }
          : {}),
      };
      if (editingPastoralId) {
        await pastoralsApi.update(editingPastoralId, payload);
        setFeedback("Pastoral atualizada com sucesso.");
      } else {
        const res = await pastoralsApi.create(payload);
        setFeedback(`Pastoral #${res.id} criada com sucesso.`);
        setSelectedId(res.id);
      }
      setPastoralModal(false);
      await loadBase();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePastoral = async (id: number) => {
    if (!confirm("Deseja realmente excluir esta pastoral?")) return;
    setError(null);
    try {
      await pastoralsApi.delete(id);
      setFeedback("Pastoral excluída.");
      if (selectedId === id) setSelectedId(null);
      await loadBase();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setError(null);
    try {
      await pastoralsApi.addMember(selectedId, {
        agentId: Number(mAgentId),
        roleInPastoral: mRole.trim() || undefined,
        startDate: mStartDate,
      });
      setFeedback("Membro vinculado à pastoral.");
      setMemberModal(false);
      await loadSubData(selectedId, "members");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRemoveMember = async (agentId: number) => {
    if (!selectedId) return;
    if (!confirm("Encerrar a participação deste agente na pastoral?")) return;
    setError(null);
    try {
      await pastoralsApi.removeMember(selectedId, agentId);
      setFeedback("Participação do agente encerrada.");
      await loadSubData(selectedId, "members");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setError(null);
    try {
      const res = await enrollmentsApi.enroll({
        pastoralId: selectedId,
        recipientId: Number(enrollRecipientId),
      });
      setFeedback(
        res.status === "ATIVO"
          ? "Beneficiário inscrito como ATIVO na pastoral."
          : `Sem vagas imediatas: beneficiário entrou na fila de espera (posição ${res.queuePosition}).`
      );
      setEnrollModal(false);
      setEnrollRecipientId("");
      await loadSubData(selectedId, "enrollments");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleCloseEnrollment = async (enrollmentId: number) => {
    if (!selectedId) return;
    if (!confirm("Encerrar esta inscrição e promover a fila de espera se houver?")) return;
    setError(null);
    try {
      await enrollmentsApi.close(enrollmentId);
      setFeedback("Inscrição encerrada (e fila atualizada automaticamente).");
      await loadSubData(selectedId, "enrollments");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleJustifyAbsence = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!justifyModal || !selectedId) return;
    setSaving(true);
    setError(null);
    try {
      await enrollmentsApi.justifyAbsence(justifyModal.id, {
        month: justifyMonth,
        reason: justifyReason.trim(),
      });
      setFeedback(`Falta justificada para ${justifyMonth}.`);
      setJustifyModal(null);
      setJustifyReason("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleEvaluateAbsences = async () => {
    if (!selectedId) return;
    if (!confirm("Executar avaliação de faltas (RN05) para esta pastoral agora?")) return;
    setError(null);
    try {
      const res = await pastoralsApi.evaluateAbsences(selectedId);
      setFeedback(
        `Avaliação concluída: ${res.closedEnrollmentIds.length} encerrada(s), ${res.promotedEnrollmentIds.length} promovida(s) da fila.`
      );
      await loadSubData(selectedId, "enrollments");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleCancelReferral = async (referralId: number) => {
    if (!selectedId) return;
    if (!confirm("Cancelar este encaminhamento?")) return;
    setError(null);
    try {
      await referralsApi.cancel(referralId);
      setFeedback("Encaminhamento cancelado.");
      await loadSubData(selectedId, "referrals");
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <div>
      <SectionHeader
        title="Pastorais, Equipes e Inscrições"
        subtitle="Configure modalidades de atendimento, vagas, membros, fila de espera e faltas (RN05)"
        actions={
          <button type="button" onClick={openCreatePastoral} className={primaryBtnClass}>
            <Plus className="w-4 h-4" />
            <span>Nova Pastoral</span>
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

      {loading ? (
        <LoadingState label="Carregando pastorais..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            {pastorals.length === 0 ? (
              <EmptyState title="Nenhuma pastoral cadastrada" />
            ) : (
              pastorals.map((p) => {
                const active = selectedId === p.id;
                return (
                  <div
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`p-4 bg-white rounded-2xl border transition-all cursor-pointer ${
                      active ? "border-[#1b2a56] ring-2 ring-[#1b2a56]/10" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-slate-400">#{p.id}</span>
                        <h3 className="text-sm font-bold text-slate-900">{p.name}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Coord.: {p.coordinator?.user?.name ?? `#${p.coordinatorId}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button type="button" onClick={() => openEditPastoral(p.id)} className={secondaryBtnClass}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {isCoordinator && (
                          <button type="button" onClick={() => handleDeletePastoral(p.id)} className={dangerBtnClass}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      <Badge tone="blue">{ENROLLMENT_MODE_LABELS[p.enrollmentMode]}</Badge>
                      {p.capacity !== null && <Badge tone="slate">Vagas: {p.capacity}</Badge>}
                      {p.serviceLimitPerActivity !== null && (
                        <Badge tone="amber">Limite/ativ.: {p.serviceLimitPerActivity}</Badge>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7">
            {!selectedPastoral ? (
              <EmptyState title="Selecione uma pastoral" description="Escolha uma pastoral à esquerda para gerenciar inscrições, membros e encaminhamentos." />
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="mb-4">
                  <h2 className="text-lg font-bold text-[#1a2d5a]">{selectedPastoral.name}</h2>
                  {selectedPastoral.description && (
                    <p className="text-xs text-slate-600 mt-1">{selectedPastoral.description}</p>
                  )}
                  <p className="text-[11px] text-slate-500 mt-1">
                    Modalidade: <strong>{ENROLLMENT_MODE_LABELS[selectedPastoral.enrollmentMode]}</strong> • Limite de faltas:{" "}
                    <strong>{selectedPastoral.absenceLimitMonths} mês(es)</strong> • Justificativa preserva vaga:{" "}
                    <strong>{selectedPastoral.justificationPreventsLoss ? "Sim" : "Não"}</strong>
                  </p>
                </div>

                <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3 mb-4">
                  <button
                    type="button"
                    onClick={() => setSubTab("enrollments")}
                    className={subTab === "enrollments" ? primaryBtnClass : secondaryBtnClass}
                  >
                    Inscrições & Fila
                  </button>
                  {isCoordinator && (
                    <button
                      type="button"
                      onClick={() => setSubTab("members")}
                      className={subTab === "members" ? primaryBtnClass : secondaryBtnClass}
                    >
                      <Users className="w-3.5 h-3.5" />
                      <span>Membros</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSubTab("referrals")}
                    className={subTab === "referrals" ? primaryBtnClass : secondaryBtnClass}
                  >
                    Encaminhamentos Pendentes
                  </button>
                </div>

                {subTab === "enrollments" && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <select
                        value={enrollmentStatusFilter}
                        onChange={(e) =>
                          setEnrollmentStatusFilter(e.target.value as "" | "ATIVO" | "EM_ESPERA" | "ENCERRADO")
                        }
                        className="px-3 py-1.5 rounded-xl border border-slate-300 text-xs bg-white"
                      >
                        <option value="">Todos os status</option>
                        <option value="ATIVO">Ativos</option>
                        <option value="EM_ESPERA">Fila de Espera</option>
                        <option value="ENCERRADO">Encerrados</option>
                      </select>
                      <div className="flex flex-wrap gap-2">
                        {isCoordinator && selectedPastoral.enrollmentMode === "MONTHLY_QUOTA" && (
                          <button type="button" onClick={handleEvaluateAbsences} className={secondaryBtnClass}>
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                            <span>Avaliar Faltas</span>
                          </button>
                        )}
                        {selectedPastoral.enrollmentMode !== "FREE_DEMAND" && (
                          <button type="button" onClick={() => setEnrollModal(true)} className={primaryBtnClass}>
                            <Plus className="w-3.5 h-3.5" />
                            <span>Inscrever Beneficiário</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {loadingSub ? (
                      <LoadingState label="Carregando inscrições..." />
                    ) : enrollments.length === 0 ? (
                      <EmptyState title="Nenhuma inscrição" description="Inscreva um beneficiário nesta pastoral." />
                    ) : (
                      <div className="space-y-2.5">
                        {enrollments.map((enr) => (
                          <div key={enr.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="text-sm font-bold text-slate-800">
                                {recipientNameById(enr.recipientId)}
                              </p>
                              <div className="flex flex-wrap items-center gap-2 mt-1">
                                <Badge
                                  tone={
                                    enr.status === "ATIVO"
                                      ? "emerald"
                                      : enr.status === "EM_ESPERA"
                                      ? "amber"
                                      : "slate"
                                  }
                                >
                                  {ENROLLMENT_STATUS_LABELS[enr.status]}
                                  {enr.queuePosition ? ` (#${enr.queuePosition})` : ""}
                                </Badge>
                                <span className="text-[11px] text-slate-500">
                                  Inscrito em {formatDate(enr.enrolledAt)}
                                  {enr.cycleYear ? ` • Ciclo ${enr.cycleYear}` : ""}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {enr.status === "ATIVO" && selectedPastoral.enrollmentMode === "MONTHLY_QUOTA" && (
                                <button
                                  type="button"
                                  onClick={() => setJustifyModal(enr)}
                                  className={secondaryBtnClass}
                                >
                                  Justificar Falta
                                </button>
                              )}
                              {isCoordinator && enr.status !== "ENCERRADO" && (
                                <button
                                  type="button"
                                  onClick={() => handleCloseEnrollment(enr.id)}
                                  className={dangerBtnClass}
                                >
                                  Encerrar
                                </button>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {subTab === "members" && isCoordinator && (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={activeMembersOnly}
                          onChange={(e) => setActiveMembersOnly(e.target.checked)}
                        />
                        <span>Mostrar apenas membros ativos</span>
                      </label>
                      <button type="button" onClick={() => setMemberModal(true)} className={primaryBtnClass}>
                        <UserPlus className="w-3.5 h-3.5" />
                        <span>Vincular Agente</span>
                      </button>
                    </div>

                    {loadingSub ? (
                      <LoadingState label="Carregando equipe..." />
                    ) : members.length === 0 ? (
                      <EmptyState title="Nenhum membro listado" />
                    ) : (
                      <div className="space-y-2.5">
                        {members.map((m) => (
                          <div key={`${m.agentId}-${m.startDate}`} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2">
                            <div>
                              <p className="text-sm font-bold text-slate-800">{m.name}</p>
                              <p className="text-xs text-slate-500">
                                {m.roleInPastoral ?? "Membro"} • Início: {formatDate(m.startDate)}
                                {m.endDate ? ` • Fim: ${formatDate(m.endDate)}` : ""}
                              </p>
                            </div>
                            {!m.endDate && (
                              <button
                                type="button"
                                onClick={() => handleRemoveMember(m.agentId)}
                                className={dangerBtnClass}
                                title="Encerrar participação"
                              >
                                <UserMinus className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {subTab === "referrals" && (
                  <div className="space-y-3">
                    {loadingSub ? (
                      <LoadingState label="Carregando encaminhamentos..." />
                    ) : referrals.length === 0 ? (
                      <EmptyState title="Nenhum encaminhamento pendente" description="Encaminhamentos direcionados para esta pastoral aparecerão aqui." />
                    ) : (
                      referrals.map((ref) => (
                        <div key={ref.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-bold text-slate-800">{ref.recipientName}</p>
                            <p className="text-xs text-slate-500">
                              Origem: <strong>{ref.fromPastoralName}</strong> • {formatDate(ref.createdAt)}
                            </p>
                            {ref.reason && <p className="text-xs text-slate-600 mt-1">{ref.reason}</p>}
                            <div className="mt-1.5">
                              <Badge tone="amber">{REFERRAL_STATUS_LABELS[ref.status]}</Badge>
                            </div>
                          </div>
                          {ref.status === "PENDENTE" && (
                            <button
                              type="button"
                              onClick={() => handleCancelReferral(ref.id)}
                              className={secondaryBtnClass}
                            >
                              <XCircle className="w-3.5 h-3.5 text-rose-600" />
                              <span>Cancelar</span>
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <Modal
        open={pastoralModal}
        title={editingPastoralId ? `Editar Pastoral #${editingPastoralId}` : "Nova Pastoral"}
        onClose={() => setPastoralModal(false)}
      >
        <form onSubmit={handleSavePastoral} className="space-y-3.5">
          <div>
            <label className={labelClass}>Nome *</label>
            <input type="text" required value={pName} onChange={(e) => setPName(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Descrição</label>
            <textarea rows={2} value={pDescription} onChange={(e) => setPDescription(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Área de Atuação</label>
              <input type="text" value={pArea} onChange={(e) => setPArea(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Coordenador *</label>
              <select required value={pCoordinatorId} onChange={(e) => setPCoordinatorId(e.target.value)} className={inputClass}>
                <option value="">Selecione...</option>
                {agents.map((a) => (
                  <option key={a.data.userId} value={a.data.userId}>
                    #{a.data.userId} — {agentName(a)}
                  </option>
                ))}
              </select>
            </div>
          </div>
          {isCoordinator && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Modalidade de Inscrição</label>
                  <select value={pMode} onChange={(e) => setPMode(e.target.value as EnrollmentMode)} className={inputClass}>
                    <option value="CONTINUOUS">Contínuo</option>
                    <option value="ANNUAL">Ciclo Anual</option>
                    <option value="MONTHLY_QUOTA">Cota Mensal</option>
                    <option value="FREE_DEMAND">Demanda Livre</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Limite de Vagas (vazio = ilimitado)</label>
                  <input type="number" min={1} value={pCapacity} onChange={(e) => setPCapacity(e.target.value)} className={inputClass} />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Limite de Faltas (meses)</label>
                  <input type="number" min={1} max={12} value={pAbsenceLimit} onChange={(e) => setPAbsenceLimit(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Limite Atend./Atividade</label>
                  <input type="number" min={1} value={pServiceLimit} onChange={(e) => setPServiceLimit(e.target.value)} className={inputClass} />
                </div>
              </div>
              <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                <input type="checkbox" checked={pJustifyPrevents} onChange={(e) => setPJustifyPrevents(e.target.checked)} />
                <span>Justificativa de falta evita perda da vaga</span>
              </label>
            </>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setPastoralModal(false)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>
              {saving ? "Salvando..." : "Salvar Pastoral"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={memberModal} title="Vincular Agente à Pastoral" onClose={() => setMemberModal(false)}>
        <form onSubmit={handleAddMember} className="space-y-3.5">
          <div>
            <label className={labelClass}>Agente *</label>
            <select required value={mAgentId} onChange={(e) => setMAgentId(e.target.value)} className={inputClass}>
              <option value="">Selecione um agente...</option>
              {agents.map((a) => (
                <option key={a.data.userId} value={a.data.userId}>
                  #{a.data.userId} — {agentName(a)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Papel na Pastoral</label>
            <input type="text" value={mRole} onChange={(e) => setMRole(e.target.value)} placeholder="Ex.: Coordenador Adjunto, Voluntário" className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Data de Início *</label>
            <input type="date" required value={mStartDate} onChange={(e) => setMStartDate(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setMemberModal(false)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>Vincular</button>
          </div>
        </form>
      </Modal>

      <Modal open={enrollModal} title="Inscrever Beneficiário na Pastoral" onClose={() => setEnrollModal(false)}>
        <form onSubmit={handleEnroll} className="space-y-4">
          <div>
            <label className={labelClass}>Beneficiário *</label>
            <select required value={enrollRecipientId} onChange={(e) => setEnrollRecipientId(e.target.value)} className={inputClass}>
              <option value="">Selecione...</option>
              {recipients.map((r) => (
                <option key={r.data.userId} value={r.data.userId}>
                  #{r.data.userId} — {r.visibility === "FULL" ? r.data.user.name : r.data.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEnrollModal(false)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>Confirmar Inscrição</button>
          </div>
        </form>
      </Modal>

      <Modal
        open={justifyModal !== null}
        title={`Justificar Falta — Inscrição #${justifyModal?.id ?? ""}`}
        onClose={() => setJustifyModal(null)}
      >
        <form onSubmit={handleJustifyAbsence} className="space-y-4">
          <div>
            <label className={labelClass}>Mês de Referência (AAAA-MM) *</label>
            <input type="month" required value={justifyMonth} onChange={(e) => setJustifyMonth(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Motivo da Justificativa *</label>
            <textarea rows={3} required minLength={3} value={justifyReason} onChange={(e) => setJustifyReason(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setJustifyModal(null)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>Registrar Justificativa</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
