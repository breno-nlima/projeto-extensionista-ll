"use client";

import React, { useEffect, useState } from "react";
import { Edit2, History, Mail, Plus, Trash2 } from "lucide-react";
import { agentsApi } from "@/lib/api/endpoints";
import type { ActorDto, AgentAccessLevel, AgentViewDto, AuditLogDto } from "@/lib/api/types";
import { ACCESS_LEVEL_LABELS, errorMessage, formatDate, formatDateTime } from "@/lib/api/format";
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

export default function AgentsSection({ actor }: { actor: ActorDto }) {
  const isCoordinator = actor.accessLevel === "COORDENADOR";

  const [agents, setAgents] = useState<AgentViewDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Criar/Editar Agente
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [role, setRole] = useState("");
  const [joinDate, setJoinDate] = useState("");
  const [areaOfWork, setAreaOfWork] = useState("");
  const [accessLevel, setAccessLevel] = useState<AgentAccessLevel>("AGENTE");
  const [saving, setSaving] = useState(false);

  // Auditoria
  const [auditAgentId, setAuditAgentId] = useState<number | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogDto[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [hasMoreAudit, setHasMoreAudit] = useState(false);

  const loadAgents = async () => {
    setLoading(true);
    setError(null);
    try {
      setAgents(await agentsApi.list());
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAgents();
  }, []);

  const openCreate = () => {
    setEditingId(null);
    setName("");
    setCpf("");
    setBirthDate("");
    setPhone("");
    setEmail("");
    setAddress("");
    setRole("");
    setJoinDate("");
    setAreaOfWork("");
    setAccessLevel("AGENTE");
    setModalOpen(true);
  };

  const openEdit = async (id: number) => {
    setError(null);
    try {
      const view = await agentsApi.getById(id);
      if (view.visibility !== "FULL") {
        setError("Você não tem permissão para editar dados detalhados deste agente.");
        return;
      }
      setEditingId(id);
      setName(view.data.user.name);
      setCpf(view.data.user.cpf ?? "");
      setBirthDate("");
      setPhone(view.data.user.phone ?? "");
      setEmail(view.data.user.email ?? "");
      setAddress(view.data.user.address ?? "");
      setRole(view.data.role ?? "");
      setJoinDate(view.data.joinDate ? view.data.joinDate.slice(0, 10) : "");
      setAreaOfWork(view.data.areaOfWork ?? "");
      setAccessLevel(view.data.accessLevel);
      setModalOpen(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      if (editingId) {
        await agentsApi.update(editingId, {
          name: name.trim() || undefined,
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          address: address.trim() || undefined,
          role: role.trim() || undefined,
          joinDate: joinDate || undefined,
          areaOfWork: areaOfWork.trim() || undefined,
          accessLevel: isCoordinator ? accessLevel : undefined,
        });
        setFeedback("Agente atualizado com sucesso.");
      } else {
        const res = await agentsApi.create({
          name: name.trim(),
          cpf: cpf.trim(),
          birthDate: birthDate || undefined,
          phone: phone.trim() || undefined,
          email: email.trim(),
          address: address.trim() || undefined,
          role: role.trim() || undefined,
          joinDate: joinDate || undefined,
          areaOfWork: areaOfWork.trim() || undefined,
          accessLevel,
        });
        setFeedback(
          res.inviteSent
            ? `Agente #${res.userId} cadastrado e convite enviado por e-mail!`
            : `Agente #${res.userId} cadastrado, mas o envio do convite falhou: ${res.inviteError ?? "tente reenviar."}`
        );
      }
      setModalOpen(false);
      await loadAgents();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Deseja realmente excluir este agente?")) return;
    setError(null);
    setFeedback(null);
    try {
      await agentsApi.delete(id);
      setFeedback("Agente excluído.");
      await loadAgents();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleSendInvite = async (id: number) => {
    setError(null);
    setFeedback(null);
    try {
      await agentsApi.sendInvite(id);
      setFeedback(`Convite enviado para o agente #${id}.`);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const openAuditLog = async (id: number) => {
    setAuditAgentId(id);
    setAuditLogs([]);
    setLoadingAudit(true);
    setError(null);
    try {
      const logs = await agentsApi.auditLog(id, { limit: 30 });
      setAuditLogs(logs);
      setHasMoreAudit(logs.length === 30);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingAudit(false);
    }
  };

  const loadMoreAudit = async () => {
    if (!auditAgentId || auditLogs.length === 0) return;
    const last = auditLogs[auditLogs.length - 1];
    setLoadingAudit(true);
    try {
      const older = await agentsApi.auditLog(auditAgentId, {
        limit: 30,
        before: new Date(last.dataHora).toISOString(),
      });
      setAuditLogs((prev) => [...prev, ...older]);
      setHasMoreAudit(older.length === 30);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingAudit(false);
    }
  };

  return (
    <div>
      <SectionHeader
        title="Agentes Pastorais e Auditoria"
        subtitle="Equipe voluntária, níveis de acesso, convites por e-mail e trilha de auditoria"
        actions={
          isCoordinator && (
            <button type="button" onClick={openCreate} className={primaryBtnClass}>
              <Plus className="w-4 h-4" />
              <span>Cadastrar Agente</span>
            </button>
          )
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
        <LoadingState label="Carregando agentes..." />
      ) : agents.length === 0 ? (
        <EmptyState title="Nenhum agente encontrado" />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {agents.map((view) => {
            const isFull = view.visibility === "FULL";
            const id = view.data.userId;
            const agentName = isFull ? view.data.user.name : view.data.name;
            return (
              <div key={id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between gap-3">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold text-slate-400">#{id}</span>
                      <h3 className="text-sm font-bold text-slate-900">{agentName}</h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {view.data.role ?? "Função não informada"}
                        {view.data.areaOfWork ? ` • ${view.data.areaOfWork}` : ""}
                      </p>
                    </div>
                    {isFull && (
                      <Badge
                        tone={
                          view.data.accessLevel === "COORDENADOR"
                            ? "purple"
                            : view.data.accessLevel === "EQUIPE_MEDICA"
                            ? "emerald"
                            : "blue"
                        }
                      >
                        {ACCESS_LEVEL_LABELS[view.data.accessLevel]}
                      </Badge>
                    )}
                  </div>

                  {isFull && (
                    <div className="mt-3 pt-3 border-t border-slate-100 text-xs text-slate-600 space-y-1">
                      <p><strong>E-mail:</strong> {view.data.user.email ?? "—"}</p>
                      <p><strong>CPF:</strong> {view.data.user.cpf ?? "—"} • <strong>Tel.:</strong> {view.data.user.phone ?? "—"}</p>
                      <p><strong>Ingresso:</strong> {formatDate(view.data.joinDate)}</p>
                    </div>
                  )}
                </div>

                {(isCoordinator || id === actor.userId) && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <button type="button" onClick={() => openEdit(id)} className={secondaryBtnClass}>
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Editar</span>
                    </button>
                    {isCoordinator && (
                      <>
                        <button type="button" onClick={() => handleSendInvite(id)} className={secondaryBtnClass}>
                          <Mail className="w-3.5 h-3.5" />
                          <span>Reenviar Convite</span>
                        </button>
                        <button type="button" onClick={() => openAuditLog(id)} className={secondaryBtnClass}>
                          <History className="w-3.5 h-3.5" />
                          <span>Auditoria</span>
                        </button>
                        {id !== actor.userId && (
                          <button type="button" onClick={() => handleDelete(id)} className={dangerBtnClass}>
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      <Modal
        open={modalOpen}
        title={editingId ? `Editar Agente #${editingId}` : "Cadastrar Novo Agente"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSave} className="space-y-3.5">
          <div>
            <label className={labelClass}>Nome Completo *</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>
          {!editingId && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>CPF *</label>
                <input type="text" required value={cpf} onChange={(e) => setCpf(e.target.value)} placeholder="000.000.000-00" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Data de Nascimento</label>
                <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={inputClass} />
              </div>
            </div>
          )}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>E-mail (Login) *</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Telefone</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div>
            <label className={labelClass}>Endereço</label>
            <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Função</label>
              <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Ex.: Voluntário, Médico" className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Área de Atuação</label>
              <input type="text" value={areaOfWork} onChange={(e) => setAreaOfWork(e.target.value)} className={inputClass} />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Data de Ingresso</label>
              <input type="date" value={joinDate} onChange={(e) => setJoinDate(e.target.value)} className={inputClass} />
            </div>
            {isCoordinator && (
              <div>
                <label className={labelClass}>Nível de Acesso</label>
                <select value={accessLevel} onChange={(e) => setAccessLevel(e.target.value as AgentAccessLevel)} className={inputClass}>
                  <option value="AGENTE">Agente Pastoral</option>
                  <option value="EQUIPE_MEDICA">Equipe Médica</option>
                  <option value="COORDENADOR">Coordenador</option>
                </select>
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>
              {saving ? "Salvando..." : editingId ? "Atualizar" : "Cadastrar e Enviar Convite"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={auditAgentId !== null}
        title={`Log de Auditoria — Agente #${auditAgentId ?? ""}`}
        onClose={() => setAuditAgentId(null)}
        maxWidth="max-w-2xl"
      >
        {loadingAudit && auditLogs.length === 0 ? (
          <LoadingState label="Carregando auditoria..." />
        ) : auditLogs.length === 0 ? (
          <EmptyState title="Nenhum registro de auditoria" description="Este agente ainda não registrou ações auditáveis." />
        ) : (
          <div className="space-y-3">
            <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
              {auditLogs.map((log) => (
                <div key={log.id} className="p-3 bg-white flex items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-[#1a2d5a]">{log.acao}</span>
                    {log.entidadeAfetada && (
                      <span className="text-slate-500 ml-2">
                        ({log.entidadeAfetada}
                        {log.entidadeIdAfetado !== null ? ` #${log.entidadeIdAfetado}` : ""})
                      </span>
                    )}
                  </div>
                  <span className="text-slate-400 shrink-0">{formatDateTime(log.dataHora)}</span>
                </div>
              ))}
            </div>
            {hasMoreAudit && (
              <div className="text-center">
                <button type="button" onClick={loadMoreAudit} disabled={loadingAudit} className={secondaryBtnClass}>
                  {loadingAudit ? "Carregando..." : "Carregar mais antigos"}
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
