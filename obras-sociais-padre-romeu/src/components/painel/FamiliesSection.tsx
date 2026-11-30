"use client";

import React, { useEffect, useState } from "react";
import { Edit2, Plus, Trash2, Users } from "lucide-react";
import { dependentsApi, familiesApi } from "@/lib/api/endpoints";
import type { ActorDto, DependentDto, FamilyViewDto } from "@/lib/api/types";
import { errorMessage, formatCurrency, formatDate } from "@/lib/api/format";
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

export default function FamiliesSection({ actor }: { actor: ActorDto }) {
  const isCoordinator = actor.accessLevel === "COORDENADOR";
  const canViewIncome = actor.accessLevel === "COORDENADOR" || actor.accessLevel === "EQUIPE_MEDICA";

  const [families, setFamilies] = useState<FamilyViewDto[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [dependents, setDependents] = useState<DependentDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingDeps, setLoadingDeps] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Família
  const [familyModalOpen, setFamilyModalOpen] = useState(false);
  const [editingFamilyId, setEditingFamilyId] = useState<number | null>(null);
  const [responsibleName, setResponsibleName] = useState("");
  const [address, setAddress] = useState("");
  const [totalFamilyIncome, setTotalFamilyIncome] = useState("");
  const [memberCount, setMemberCount] = useState("");

  // Modal Dependente
  const [depModalOpen, setDepModalOpen] = useState(false);
  const [editingDepId, setEditingDepId] = useState<number | null>(null);
  const [depName, setDepName] = useState("");
  const [depBirthDate, setDepBirthDate] = useState("");
  const [depRelationship, setDepRelationship] = useState("");
  const [depNotes, setDepNotes] = useState("");

  const [saving, setSaving] = useState(false);

  const loadFamilies = async () => {
    setLoading(true);
    setError(null);
    try {
      const list = await familiesApi.list();
      setFamilies(list);
      if (selectedId && !list.some((f) => f.data.id === selectedId)) {
        setSelectedId(null);
        setDependents([]);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadDependents = async (familyId: number) => {
    setLoadingDeps(true);
    setError(null);
    try {
      const list = await familiesApi.listDependents(familyId);
      setDependents(list);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingDeps(false);
    }
  };

  useEffect(() => {
    loadFamilies();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedId) loadDependents(selectedId);
  }, [selectedId]);

  const openCreateFamily = () => {
    setEditingFamilyId(null);
    setResponsibleName("");
    setAddress("");
    setTotalFamilyIncome("");
    setMemberCount("");
    setFamilyModalOpen(true);
  };

  const openEditFamily = async (id: number) => {
    setError(null);
    try {
      const view = await familiesApi.getById(id);
      setEditingFamilyId(id);
      setResponsibleName(view.data.responsibleName);
      setAddress(view.data.address ?? "");
      setTotalFamilyIncome(
        view.visibility === "FULL" && view.data.totalFamilyIncome !== null
          ? String(view.data.totalFamilyIncome)
          : ""
      );
      setMemberCount(view.data.memberCount !== null ? String(view.data.memberCount) : "");
      setFamilyModalOpen(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleSaveFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      const payload = {
        responsibleName: responsibleName.trim(),
        address: address.trim() || undefined,
        totalFamilyIncome: totalFamilyIncome !== "" ? Number(totalFamilyIncome) : undefined,
        memberCount: memberCount !== "" ? Number(memberCount) : undefined,
      };
      if (editingFamilyId) {
        await familiesApi.update(editingFamilyId, payload);
        setFeedback("Família atualizada com sucesso.");
      } else {
        const res = await familiesApi.create(payload);
        setFeedback(`Família #${res.id} cadastrada com sucesso.`);
        setSelectedId(res.id);
      }
      setFamilyModalOpen(false);
      await loadFamilies();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteFamily = async (id: number) => {
    if (!confirm("Deseja realmente excluir esta família?")) return;
    setError(null);
    setFeedback(null);
    try {
      await familiesApi.delete(id);
      setFeedback("Família excluída.");
      if (selectedId === id) {
        setSelectedId(null);
        setDependents([]);
      }
      await loadFamilies();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const openCreateDependent = () => {
    setEditingDepId(null);
    setDepName("");
    setDepBirthDate("");
    setDepRelationship("");
    setDepNotes("");
    setDepModalOpen(true);
  };

  const openEditDependent = async (id: number) => {
    setError(null);
    try {
      const dep = await dependentsApi.getById(id);
      setEditingDepId(id);
      setDepName(dep.name);
      setDepBirthDate(dep.birthDate ? dep.birthDate.slice(0, 10) : "");
      setDepRelationship(dep.relationship ?? "");
      setDepNotes(dep.notes ?? "");
      setDepModalOpen(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleSaveDependent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      if (editingDepId) {
        await dependentsApi.update(editingDepId, {
          name: depName.trim(),
          birthDate: depBirthDate || undefined,
          relationship: depRelationship.trim() || undefined,
          notes: depNotes.trim() || undefined,
        });
        setFeedback("Dependente atualizado com sucesso.");
      } else {
        await dependentsApi.create({
          familyId: selectedId,
          name: depName.trim(),
          birthDate: depBirthDate || undefined,
          relationship: depRelationship.trim() || undefined,
          notes: depNotes.trim() || undefined,
        });
        setFeedback("Dependente adicionado à família.");
      }
      setDepModalOpen(false);
      await loadDependents(selectedId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteDependent = async (id: number) => {
    if (!selectedId) return;
    if (!confirm("Deseja remover este dependente?")) return;
    setError(null);
    try {
      await dependentsApi.delete(id);
      setFeedback("Dependente excluído.");
      await loadDependents(selectedId);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const selectedFamily = families.find((f) => f.data.id === selectedId) ?? null;

  return (
    <div>
      <SectionHeader
        title="Famílias e Dependentes"
        subtitle="Gerencie núcleos familiares, renda familiar e dependentes vinculados"
        actions={
          <button type="button" onClick={openCreateFamily} className={primaryBtnClass}>
            <Plus className="w-4 h-4" />
            <span>Nova Família</span>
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
        <LoadingState label="Carregando famílias..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-3">
            {families.length === 0 ? (
              <EmptyState title="Nenhuma família cadastrada" description="Cadastre a primeira família para vincular beneficiários." />
            ) : (
              families.map((view) => {
                const f = view.data;
                const active = selectedId === f.id;
                return (
                  <div
                    key={f.id}
                    onClick={() => setSelectedId(f.id)}
                    className={`p-4 rounded-2xl border bg-white transition-all cursor-pointer ${
                      active ? "border-[#1b2a56] ring-2 ring-[#1b2a56]/10" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-slate-400">#{f.id}</span>
                          <h3 className="text-sm font-bold text-slate-900">{f.responsibleName}</h3>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{f.address ?? "Endereço não informado"}</p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <Badge tone="blue">{f.memberCount ?? "—"} membros</Badge>
                          {view.visibility === "FULL" && (
                            <Badge tone="emerald">Renda: {formatCurrency(view.data.totalFamilyIncome)}</Badge>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => openEditFamily(f.id)}
                          className={secondaryBtnClass}
                          title="Editar família"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        {isCoordinator && (
                          <button
                            type="button"
                            onClick={() => handleDeleteFamily(f.id)}
                            className={dangerBtnClass}
                            title="Excluir família"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="lg:col-span-5">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sticky top-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-[#1a2d5a] flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    <span>Dependentes</span>
                  </h2>
                  <p className="text-xs text-slate-500">
                    {selectedFamily
                      ? `Família #${selectedFamily.data.id} — ${selectedFamily.data.responsibleName}`
                      : "Selecione uma família à esquerda"}
                  </p>
                </div>
                {selectedFamily && (
                  <button type="button" onClick={openCreateDependent} className={primaryBtnClass}>
                    <Plus className="w-3.5 h-3.5" />
                    <span>Adicionar</span>
                  </button>
                )}
              </div>

              {!selectedFamily ? (
                <EmptyState title="Nenhuma família selecionada" description="Clique em uma família para visualizar e gerenciar dependentes." />
              ) : loadingDeps ? (
                <LoadingState label="Carregando dependentes..." />
              ) : dependents.length === 0 ? (
                <EmptyState title="Sem dependentes" description="Nenhum dependente cadastrado nesta família." />
              ) : (
                <div className="space-y-3">
                  {dependents.map((dep) => (
                    <div key={dep.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-800">{dep.name}</p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {dep.relationship ?? "Parentesco não informado"} • Nasc.: {formatDate(dep.birthDate)}
                          </p>
                          {dep.notes && <p className="text-xs text-slate-600 mt-1">{dep.notes}</p>}
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => openEditDependent(dep.id)}
                            className="p-1.5 rounded-lg text-slate-600 hover:bg-white border border-transparent hover:border-slate-200 cursor-pointer"
                            title="Editar dependente"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {isCoordinator && (
                            <button
                              type="button"
                              onClick={() => handleDeleteDependent(dep.id)}
                              className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 cursor-pointer"
                              title="Excluir dependente"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <Modal
        open={familyModalOpen}
        title={editingFamilyId ? `Editar Família #${editingFamilyId}` : "Nova Família"}
        onClose={() => setFamilyModalOpen(false)}
      >
        <form onSubmit={handleSaveFamily} className="space-y-4">
          <div>
            <label className={labelClass}>Nome do Responsável *</label>
            <input
              type="text"
              required
              minLength={2}
              value={responsibleName}
              onChange={(e) => setResponsibleName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Endereço</label>
            <input
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Nº de Membros</label>
              <input
                type="number"
                min={1}
                value={memberCount}
                onChange={(e) => setMemberCount(e.target.value)}
                className={inputClass}
              />
            </div>
            {(canViewIncome || !editingFamilyId) && (
              <div>
                <label className={labelClass}>Renda Familiar Total (R$)</label>
                <input
                  type="number"
                  step="0.01"
                  min={0}
                  value={totalFamilyIncome}
                  onChange={(e) => setTotalFamilyIncome(e.target.value)}
                  className={inputClass}
                />
              </div>
            )}
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFamilyModalOpen(false)} className={secondaryBtnClass}>
              Cancelar
            </button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>
              {saving ? "Salvando..." : "Salvar Família"}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={depModalOpen}
        title={editingDepId ? `Editar Dependente #${editingDepId}` : "Novo Dependente"}
        onClose={() => setDepModalOpen(false)}
      >
        <form onSubmit={handleSaveDependent} className="space-y-4">
          <div>
            <label className={labelClass}>Nome Completo *</label>
            <input
              type="text"
              required
              minLength={2}
              value={depName}
              onChange={(e) => setDepName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Data de Nascimento</label>
              <input
                type="date"
                value={depBirthDate}
                onChange={(e) => setDepBirthDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Parentesco</label>
              <input
                type="text"
                value={depRelationship}
                onChange={(e) => setDepRelationship(e.target.value)}
                placeholder="Ex.: Filho(a), Cônjuge"
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Observações</label>
            <textarea
              rows={3}
              value={depNotes}
              onChange={(e) => setDepNotes(e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setDepModalOpen(false)} className={secondaryBtnClass}>
              Cancelar
            </button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>
              {saving ? "Salvando..." : "Salvar Dependente"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
