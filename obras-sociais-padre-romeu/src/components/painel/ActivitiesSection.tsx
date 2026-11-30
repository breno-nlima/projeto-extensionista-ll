"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Edit2,
  Plus,
  Trash2,
  UserCheck,
} from "lucide-react";
import {
  activitiesApi,
  agentsApi,
  attendancesApi,
  pastoralsApi,
  recipientsApi,
} from "@/lib/api/endpoints";
import type {
  ActivityDto,
  ActorDto,
  AgentViewDto,
  CrossPastoralAlertDto,
  PastoralDto,
  RecipientViewDto,
  ServiceDto,
} from "@/lib/api/types";
import {
  SERVICE_STATUS_LABELS,
  errorMessage,
  formatDate,
  formatDateTime,
  isoToLocalDateTimeInput,
  localDateTimeToOffsetIso,
  nowDateTimeLocalInput,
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

export default function ActivitiesSection({ actor }: { actor: ActorDto }) {
  const isCoordinator = actor.accessLevel === "COORDENADOR";

  const [pastorals, setPastorals] = useState<PastoralDto[]>([]);
  const [agents, setAgents] = useState<AgentViewDto[]>([]);
  const [recipients, setRecipients] = useState<RecipientViewDto[]>([]);
  const [selectedPastoralId, setSelectedPastoralId] = useState<number | null>(null);
  const [activities, setActivities] = useState<ActivityDto[]>([]);
  const [selectedActivityId, setSelectedActivityId] = useState<number | null>(null);
  const [attendances, setAttendances] = useState<ServiceDto[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingAct, setLoadingAct] = useState(false);
  const [loadingAtt, setLoadingAtt] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [crossAlert, setCrossAlert] = useState<CrossPastoralAlertDto | null>(null);

  // Modal Atividade
  const [actModal, setActModal] = useState(false);
  const [editingActId, setEditingActId] = useState<number | null>(null);
  const [actTitle, setActTitle] = useState("");
  const [actType, setActType] = useState("");
  const [actResponsibleId, setActResponsibleId] = useState("");
  const [actDateTime, setActDateTime] = useState(nowDateTimeLocalInput());
  const [actLocation, setActLocation] = useState("");

  // Modal Novo Atendimento
  const [attModal, setAttModal] = useState(false);
  const [attRecipientId, setAttRecipientId] = useState("");
  const [attDateTime, setAttDateTime] = useState(nowDateTimeLocalInput());
  const [attNotes, setAttNotes] = useState("");

  // Modal Regularizar Atendimento
  const [regService, setRegService] = useState<ServiceDto | null>(null);
  const [regRecipientId, setRegRecipientId] = useState("");

  const [saving, setSaving] = useState(false);

  const recipientName = (id: number | null) => {
    if (id === null) return "Sem beneficiário vinculado";
    const r = recipients.find((x) => x.data.userId === id);
    if (!r) return `Beneficiário #${id}`;
    return r.visibility === "FULL" ? r.data.user.name : r.data.name;
  };

  const agentName = (id: number) => {
    const a = agents.find((x) => x.data.userId === id);
    if (!a) return `Agente #${id}`;
    return a.visibility === "FULL" ? a.data.user.name : a.data.name;
  };

  useEffect(() => {
    setLoading(true);
    Promise.all([pastoralsApi.list(), agentsApi.list(), recipientsApi.list()])
      .then(([pList, aList, rList]) => {
        setPastorals(pList);
        setAgents(aList);
        setRecipients(rList);
        if (pList.length > 0) setSelectedPastoralId(pList[0].id);
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const loadActivities = async (pastoralId: number) => {
    setLoadingAct(true);
    setError(null);
    try {
      const list = await pastoralsApi.listActivities(pastoralId);
      setActivities(list);
      if (list.length > 0) {
        setSelectedActivityId((prev) => (prev && list.some((a) => a.id === prev) ? prev : list[0].id));
      } else {
        setSelectedActivityId(null);
        setAttendances([]);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingAct(false);
    }
  };

  const loadAttendances = async (activityId: number) => {
    setLoadingAtt(true);
    setError(null);
    try {
      setAttendances(await activitiesApi.listAttendances(activityId));
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingAtt(false);
    }
  };

  useEffect(() => {
    if (selectedPastoralId) loadActivities(selectedPastoralId);
  }, [selectedPastoralId]);

  useEffect(() => {
    if (selectedActivityId) loadAttendances(selectedActivityId);
  }, [selectedActivityId]);

  const selectedActivity = activities.find((a) => a.id === selectedActivityId) ?? null;

  const openCreateActivity = () => {
    setEditingActId(null);
    setActTitle("");
    setActType("");
    setActResponsibleId(String(actor.userId));
    setActDateTime(nowDateTimeLocalInput());
    setActLocation("");
    setActModal(true);
  };

  const openEditActivity = async (id: number) => {
    setError(null);
    try {
      const act = await activitiesApi.getById(id);
      setEditingActId(act.id);
      setActTitle(act.title);
      setActType(act.activityType ?? "");
      setActResponsibleId(String(act.responsibleAgentId));
      setActDateTime(isoToLocalDateTimeInput(act.dateTime));
      setActLocation(act.location ?? "");
      setActModal(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleSaveActivity = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPastoralId) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const dateTime = localDateTimeToOffsetIso(actDateTime);
      if (editingActId) {
        await activitiesApi.update(editingActId, {
          title: actTitle.trim(),
          activityType: actType.trim() || undefined,
          responsibleAgentId: Number(actResponsibleId),
          dateTime,
          location: actLocation.trim() || undefined,
        });
        setFeedback("Atividade atualizada (se a data mudou, confirme-a novamente para liberar avisos).");
      } else {
        const res = await activitiesApi.create({
          pastoralId: selectedPastoralId,
          responsibleAgentId: Number(actResponsibleId),
          title: actTitle.trim(),
          activityType: actType.trim() || undefined,
          dateTime,
          location: actLocation.trim() || undefined,
        });
        setFeedback(`Atividade #${res.id} agendada.`);
        setSelectedActivityId(res.id);
      }
      setActModal(false);
      await loadActivities(selectedPastoralId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteActivity = async (id: number) => {
    if (!selectedPastoralId) return;
    if (!confirm("Deseja realmente excluir esta atividade?")) return;
    setError(null);
    try {
      await activitiesApi.delete(id);
      setFeedback("Atividade excluída.");
      await loadActivities(selectedPastoralId);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleConfirmDate = async (id: number) => {
    if (!selectedPastoralId) return;
    setError(null);
    try {
      await activitiesApi.confirmDate(id);
      setFeedback("Data da atividade confirmada! Os lembretes automáticos de WhatsApp estão liberados (RN18).");
      await loadActivities(selectedPastoralId);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleRegisterAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedActivityId) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    setCrossAlert(null);
    try {
      const res = await attendancesApi.register({
        activityId: selectedActivityId,
        recipientId: attRecipientId ? Number(attRecipientId) : undefined,
        serviceDate: localDateTimeToOffsetIso(attDateTime),
        notes: attNotes.trim() || undefined,
      });
      setFeedback(`Atendimento #${res.service.id} registrado com status ${SERVICE_STATUS_LABELS[res.service.status]}.`);
      if (res.crossPastoralAlert.hasAlert) {
        setCrossAlert(res.crossPastoralAlert);
      }
      setAttModal(false);
      setAttRecipientId("");
      setAttNotes("");
      await loadAttendances(selectedActivityId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelivery = async (serviceId: number) => {
    if (!selectedActivityId) return;
    setError(null);
    try {
      await attendancesApi.confirmDelivery(serviceId);
      setFeedback(`Entrega do atendimento #${serviceId} confirmada.`);
      await loadAttendances(selectedActivityId);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleRegularize = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regService || !selectedActivityId) return;
    setSaving(true);
    setError(null);
    setCrossAlert(null);
    try {
      const res = await attendancesApi.regularize(regService.id, Number(regRecipientId));
      setFeedback(`Atendimento #${regService.id} regularizado com sucesso.`);
      if (res.crossPastoralAlert.hasAlert) {
        setCrossAlert(res.crossPastoralAlert);
      }
      setRegService(null);
      setRegRecipientId("");
      await loadAttendances(selectedActivityId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Atividades e Atendimentos"
        subtitle="Agende atividades, confirme datas (RN18), registre atendimentos (RN06/RN16) e confirme entregas"
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedPastoralId ?? ""}
              onChange={(e) => setSelectedPastoralId(Number(e.target.value))}
              className="px-3.5 py-2 rounded-xl border border-slate-300 text-xs font-semibold bg-white"
            >
              {pastorals.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            {selectedPastoralId && (
              <button type="button" onClick={openCreateActivity} className={primaryBtnClass}>
                <Plus className="w-4 h-4" />
                <span>Nova Atividade</span>
              </button>
            )}
          </div>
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
      {crossAlert && crossAlert.hasAlert && (
        <div className="mb-4">
          <Banner
            type="warning"
            message={
              `Alerta de Atendimento Cruzado (RN06): este beneficiário também foi atendido em outra(s) pastoral(is):\n` +
              crossAlert.attendances
                .map((a) => `• ${a.pastoralName} (último em ${formatDate(a.lastServiceDate)})`)
                .join("\n")
            }
            onClose={() => setCrossAlert(null)}
          />
        </div>
      )}

      {loading ? (
        <LoadingState label="Carregando atividades..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            {loadingAct ? (
              <LoadingState label="Carregando atividades da pastoral..." />
            ) : activities.length === 0 ? (
              <EmptyState title="Nenhuma atividade agendada" description="Crie uma atividade para registrar atendimentos." />
            ) : (
              activities.map((act) => {
                const active = selectedActivityId === act.id;
                const canConfirm = isCoordinator || act.responsibleAgentId === actor.userId;
                return (
                  <div
                    key={act.id}
                    onClick={() => setSelectedActivityId(act.id)}
                    className={`p-4 bg-white rounded-2xl border transition-all cursor-pointer ${
                      active ? "border-[#1b2a56] ring-2 ring-[#1b2a56]/10" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-[11px] font-bold text-slate-400">#{act.id}</span>
                        <h3 className="text-sm font-bold text-slate-900">{act.title}</h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {formatDateTime(act.dateTime)} • Resp.: {agentName(act.responsibleAgentId)}
                        </p>
                        {act.location && <p className="text-xs text-slate-500">{act.location}</p>}
                      </div>
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        <button type="button" onClick={() => openEditActivity(act.id)} className={secondaryBtnClass}>
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {isCoordinator && (
                          <button type="button" onClick={() => handleDeleteActivity(act.id)} className={dangerBtnClass}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-2 mt-3" onClick={(e) => e.stopPropagation()}>
                      {act.dateConfirmedAt ? (
                        <Badge tone="emerald">Data Confirmada ({formatDate(act.dateConfirmedAt)})</Badge>
                      ) : (
                        <Badge tone="amber">Data Não Confirmada</Badge>
                      )}
                      {!act.dateConfirmedAt && canConfirm && (
                        <button type="button" onClick={() => handleConfirmDate(act.id)} className={secondaryBtnClass}>
                          <CalendarCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Confirmar Data</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="lg:col-span-7">
            {!selectedActivity ? (
              <EmptyState title="Selecione uma atividade" description="Escolha uma atividade à esquerda para visualizar e registrar atendimentos." />
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div>
                    <h2 className="text-base font-bold text-[#1a2d5a]">
                      Atendimentos — {selectedActivity.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {formatDateTime(selectedActivity.dateTime)}
                      {selectedActivity.activityType ? ` • ${selectedActivity.activityType}` : ""}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAttDateTime(nowDateTimeLocalInput());
                      setAttModal(true);
                    }}
                    className={primaryBtnClass}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Registrar Atendimento</span>
                  </button>
                </div>

                {loadingAtt ? (
                  <LoadingState label="Carregando atendimentos..." />
                ) : attendances.length === 0 ? (
                  <EmptyState title="Nenhum atendimento registrado" description="Registre um atendimento vinculado a um beneficiário ou em demanda livre." />
                ) : (
                  <div className="space-y-2.5">
                    {attendances.map((srv) => (
                      <div key={srv.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-slate-400">#{srv.id}</span>
                            <p className="text-sm font-bold text-slate-800">{recipientName(srv.recipientId)}</p>
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">{formatDateTime(srv.serviceDate)}</p>
                          {srv.notes && <p className="text-xs text-slate-600 mt-1">{srv.notes}</p>}
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            <Badge
                              tone={
                                srv.status === "CONFIRMADO"
                                  ? "emerald"
                                  : srv.status === "PENDENTE"
                                  ? "amber"
                                  : "slate"
                              }
                            >
                              {SERVICE_STATUS_LABELS[srv.status]}
                            </Badge>
                            {srv.deliveryConfirmedAt && (
                              <Badge tone="blue">
                                Entrega confirmada em {formatDateTime(srv.deliveryConfirmedAt)}
                              </Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                          {srv.status === "PENDENTE" && (
                            <button
                              type="button"
                              onClick={() => {
                                setRegService(srv);
                                setRegRecipientId("");
                              }}
                              className={secondaryBtnClass}
                            >
                              <UserCheck className="w-3.5 h-3.5 text-amber-600" />
                              <span>Regularizar</span>
                            </button>
                          )}
                          {!srv.deliveryConfirmedAt && (
                            <button
                              type="button"
                              onClick={() => handleConfirmDelivery(srv.id)}
                              className={secondaryBtnClass}
                            >
                              <ClipboardCheck className="w-3.5 h-3.5 text-emerald-600" />
                              <span>Confirmar Entrega</span>
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      <Modal
        open={actModal}
        title={editingActId ? `Editar Atividade #${editingActId}` : "Nova Atividade"}
        onClose={() => setActModal(false)}
      >
        <form onSubmit={handleSaveActivity} className="space-y-3.5">
          <div>
            <label className={labelClass}>Título *</label>
            <input type="text" required value={actTitle} onChange={(e) => setActTitle(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Tipo de Atividade</label>
              <input type="text" value={actType} onChange={(e) => setActType(e.target.value)} placeholder="Ex.: Entrega de Cestas" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Agente Responsável *</label>
              <select required value={actResponsibleId} onChange={(e) => setActResponsibleId(e.target.value)} className={inputClass}>
                <option value="">Selecione...</option>
                {agents.map((a) => (
                  <option key={a.data.userId} value={a.data.userId}>
                    #{a.data.userId} — {a.visibility === "FULL" ? a.data.user.name : a.data.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Data e Hora *</label>
              <input type="datetime-local" required value={actDateTime} onChange={(e) => setActDateTime(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Local</label>
              <input type="text" value={actLocation} onChange={(e) => setActLocation(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setActModal(false)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>Salvar Atividade</button>
          </div>
        </form>
      </Modal>

      <Modal open={attModal} title="Registrar Atendimento" onClose={() => setAttModal(false)}>
        <form onSubmit={handleRegisterAttendance} className="space-y-3.5">
          <div>
            <label className={labelClass}>Beneficiário (opcional em demanda livre / cadastro pendente)</label>
            <select value={attRecipientId} onChange={(e) => setAttRecipientId(e.target.value)} className={inputClass}>
              <option value="">Sem beneficiário (Anônimo / Pendente)</option>
              {recipients.map((r) => (
                <option key={r.data.userId} value={r.data.userId}>
                  #{r.data.userId} — {r.visibility === "FULL" ? r.data.user.name : r.data.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Data e Hora do Atendimento *</label>
            <input type="datetime-local" required value={attDateTime} onChange={(e) => setAttDateTime(e.target.value)} className={inputClass} />
          </div>
          <div>
            <label className={labelClass}>Observações</label>
            <textarea rows={3} value={attNotes} onChange={(e) => setAttNotes(e.target.value)} className={inputClass} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setAttModal(false)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Registrar</span>
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={regService !== null}
        title={`Regularizar Atendimento #${regService?.id ?? ""}`}
        onClose={() => setRegService(null)}
      >
        <form onSubmit={handleRegularize} className="space-y-4">
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Vincule um beneficiário cadastrado para mudar este atendimento de PENDENTE para CONFIRMADO.</span>
          </div>
          <div>
            <label className={labelClass}>Beneficiário *</label>
            <select required value={regRecipientId} onChange={(e) => setRegRecipientId(e.target.value)} className={inputClass}>
              <option value="">Selecione...</option>
              {recipients.map((r) => (
                <option key={r.data.userId} value={r.data.userId}>
                  #{r.data.userId} — {r.visibility === "FULL" ? r.data.user.name : r.data.name}
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRegService(null)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>Regularizar</button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
