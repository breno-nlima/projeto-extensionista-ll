"use client";

import React, { useEffect, useState } from "react";
import {
  Camera,
  CheckCircle2,
  Edit2,
  MessageSquare,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";
import {
  attendancesApi,
  enrollmentsApi,
  familiesApi,
  pastoralsApi,
  recipientsApi,
  referralsApi,
} from "@/lib/api/endpoints";
import type {
  ActorDto,
  DuplicateCandidateDto,
  EligibilityReviewDto,
  EnrollmentDto,
  FamilyViewDto,
  ImageStatusDto,
  PastoralDto,
  RecipientViewDto,
  ReferralDto,
  ServiceDto,
  VulnerabilityRisk,
} from "@/lib/api/types";
import {
  ELIGIBILITY_LABELS,
  ENROLLMENT_STATUS_LABELS,
  REFERRAL_STATUS_LABELS,
  RISK_LABELS,
  SERVICE_STATUS_LABELS,
  errorMessage,
  formatCurrency,
  formatDate,
  formatDateTime,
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

type DetailTab = "photo" | "enrollments" | "attendances" | "reviews" | "referrals";

export default function RecipientsSection({ actor }: { actor: ActorDto }) {
  const isCoordinator = actor.accessLevel === "COORDENADOR";
  const isFullVisibility = actor.accessLevel === "COORDENADOR" || actor.accessLevel === "EQUIPE_MEDICA";

  const [recipients, setRecipients] = useState<RecipientViewDto[]>([]);
  const [families, setFamilies] = useState<FamilyViewDto[]>([]);
  const [pastorals, setPastorals] = useState<PastoralDto[]>([]);
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<RecipientViewDto | null>(null);
  const [detailTab, setDetailTab] = useState<DetailTab>("photo");

  // Dados das sub-abas do beneficiário
  const [imageStatus, setImageStatus] = useState<ImageStatusDto | null>(null);
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [recEnrollments, setRecEnrollments] = useState<EnrollmentDto[]>([]);
  const [recAttendances, setRecAttendances] = useState<ServiceDto[]>([]);
  const [recReviews, setRecReviews] = useState<EligibilityReviewDto[]>([]);
  const [recReferrals, setRecReferrals] = useState<ReferralDto[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  // Modal Criar/Editar Beneficiário
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [cpf, setCpf] = useState("");
  const [birthDate, setBirthDate] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [familyId, setFamilyId] = useState("");
  const [vulnerabilityStatus, setVulnerabilityStatus] = useState("");
  const [vulnerabilityRisk, setVulnerabilityRisk] = useState<"" | VulnerabilityRisk>("");
  const [individualIncome, setIndividualIncome] = useState("");
  const [notes, setNotes] = useState("");
  const [duplicateCandidates, setDuplicateCandidates] = useState<DuplicateCandidateDto[] | null>(null);

  // Autorização de imagem
  const [authBy, setAuthBy] = useState("");
  const [authMonths, setAuthMonths] = useState("12");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);

  // Inscrição rápida no detalhe
  const [quickPastoralId, setQuickPastoralId] = useState("");

  const [saving, setSaving] = useState(false);

  const getName = (view: RecipientViewDto) =>
    view.visibility === "FULL" ? view.data.user.name : view.data.name;

  const getCpf = (view: RecipientViewDto) =>
    view.visibility === "FULL" ? view.data.user.cpf : view.data.cpf;

  const getAddress = (view: RecipientViewDto) =>
    view.visibility === "FULL" ? view.data.user.address : view.data.address;

  const pastoralName = (id: number) =>
    pastorals.find((p) => p.id === id)?.name ?? `Pastoral #${id}`;

  const loadList = async () => {
    setLoading(true);
    setError(null);
    try {
      const [rList, fList, pList] = await Promise.all([
        recipientsApi.list(),
        familiesApi.list(),
        pastoralsApi.list(),
      ]);
      setRecipients(rList);
      setFamilies(fList);
      setPastorals(pList);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const loadDetail = async (id: number) => {
    setLoadingDetail(true);
    setError(null);
    setPhotoUrl(null);
    try {
      const [detail, imgStatus, enr, att, rev, ref] = await Promise.all([
        recipientsApi.getById(id),
        recipientsApi.getImageAuthorization(id),
        recipientsApi.listEnrollments(id),
        recipientsApi.listAttendances(id),
        recipientsApi.listEligibilityReviews(id),
        recipientsApi.listReferrals(id),
      ]);
      setSelectedDetail(detail);
      setImageStatus(imgStatus);
      setRecEnrollments(enr);
      setRecAttendances(att);
      setRecReviews(rev);
      setRecReferrals(ref);
      if (imgStatus.hasPhoto && imgStatus.photoAllowed) {
        recipientsApi
          .getPhotoUrl(id)
          .then((res) => setPhotoUrl(res.url))
          .catch(() => setPhotoUrl(null));
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoadingDetail(false);
    }
  };

  useEffect(() => {
    loadList();
  }, []);

  useEffect(() => {
    if (selectedId) loadDetail(selectedId);
  }, [selectedId]);

  const openCreate = () => {
    setEditingId(null);
    setDuplicateCandidates(null);
    setName("");
    setCpf("");
    setBirthDate("");
    setPhone("");
    setEmail("");
    setAddress("");
    setFamilyId(families[0] ? String(families[0].data.id) : "");
    setVulnerabilityStatus("");
    setVulnerabilityRisk("");
    setIndividualIncome("");
    setNotes("");
    setFormOpen(true);
  };

  const openEdit = async (id: number) => {
    setError(null);
    setDuplicateCandidates(null);
    try {
      const view = await recipientsApi.getById(id);
      setEditingId(id);
      setName(getName(view));
      setCpf(getCpf(view) ?? "");
      setBirthDate("");
      if (view.visibility === "FULL") {
        setPhone(view.data.user.phone ?? "");
        setEmail(view.data.user.email ?? "");
        setAddress(view.data.user.address ?? "");
        setFamilyId(String(view.data.familyId));
        setVulnerabilityStatus(view.data.vulnerabilityStatus ?? "");
        setVulnerabilityRisk(view.data.vulnerabilityRisk ?? "");
        setIndividualIncome(
          view.data.individualIncome !== null ? String(view.data.individualIncome) : ""
        );
        setNotes(view.data.notes ?? "");
      } else {
        setPhone("");
        setEmail("");
        setAddress(view.data.address ?? "");
        setFamilyId("");
        setVulnerabilityStatus("");
        setVulnerabilityRisk("");
        setIndividualIncome("");
        setNotes("");
      }
      setFormOpen(true);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const submitRecipient = async (confirmDuplicate = false) => {
    setSaving(true);
    setError(null);
    setFeedback(null);
    try {
      if (editingId) {
        await recipientsApi.update(editingId, {
          name: name.trim() || undefined,
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          address: address.trim() || undefined,
          familyId: familyId ? Number(familyId) : undefined,
          vulnerabilityStatus: vulnerabilityStatus.trim() || undefined,
          vulnerabilityRisk: vulnerabilityRisk || undefined,
          individualIncome: individualIncome !== "" ? Number(individualIncome) : undefined,
          notes: notes.trim() || undefined,
        });
        setFeedback("Beneficiário atualizado com sucesso.");
        setFormOpen(false);
        await loadList();
        if (selectedId === editingId) await loadDetail(editingId);
      } else {
        const res = await recipientsApi.create({
          name: name.trim(),
          cpf: cpf.trim() || undefined,
          birthDate: birthDate || undefined,
          phone: phone.trim() || undefined,
          email: email.trim() || undefined,
          address: address.trim() || undefined,
          familyId: Number(familyId),
          vulnerabilityStatus: vulnerabilityStatus.trim() || undefined,
          vulnerabilityRisk: vulnerabilityRisk || undefined,
          individualIncome: individualIncome !== "" ? Number(individualIncome) : undefined,
          notes: notes.trim() || undefined,
          confirmDuplicate,
        });

        if (res.status === "POSSIBLE_DUPLICATE") {
          setDuplicateCandidates(res.candidates);
          return;
        }
        if (res.status === "EXISTING") {
          setFeedback(`CPF já cadastrado! Reaproveitado o cadastro existente #${res.userId} (RN01).`);
        } else {
          setFeedback(`Beneficiário #${res.userId} cadastrado com sucesso.`);
        }
        setDuplicateCandidates(null);
        setFormOpen(false);
        await loadList();
        setSelectedId(res.userId);
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Deseja realmente excluir este beneficiário?")) return;
    setError(null);
    try {
      await recipientsApi.delete(id);
      setFeedback("Beneficiário excluído.");
      if (selectedId === id) {
        setSelectedId(null);
        setSelectedDetail(null);
      }
      await loadList();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleToggleWhatsappConsent = async (id: number, consented: boolean) => {
    setError(null);
    setFeedback(null);
    try {
      await recipientsApi.setWhatsappConsent(id, consented);
      setFeedback(
        consented
          ? "Consentimento para avisos via WhatsApp registrado."
          : "Consentimento de WhatsApp revogado."
      );
      await loadList();
      await loadDetail(id);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedId) return;
    setUploadingPhoto(true);
    setError(null);
    setFeedback(null);
    try {
      await recipientsApi.uploadPhoto(selectedId, file);
      setFeedback("Foto enviada e processada com sucesso.");
      await loadDetail(selectedId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setUploadingPhoto(false);
      e.target.value = "";
    }
  };

  const handleDeletePhoto = async () => {
    if (!selectedId || !confirm("Remover a foto deste beneficiário?")) return;
    setError(null);
    try {
      await recipientsApi.deletePhoto(selectedId);
      setFeedback("Foto removida.");
      await loadDetail(selectedId);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleSetImageAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId) return;
    setSaving(true);
    setError(null);
    try {
      const res = await recipientsApi.setImageAuthorization(selectedId, {
        authorizedBy: authBy.trim(),
        months: Number(authMonths) || 12,
      });
      setFeedback(`Autorização de imagem registrada (válida até ${formatDate(res.expiresAt)}).`);
      setAuthBy("");
      await loadDetail(selectedId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const handleRevokeImageAuth = async () => {
    if (!selectedId || !confirm("Revogar a autorização de imagem? A foto vinculada também será removida.")) return;
    setError(null);
    try {
      await recipientsApi.revokeImageAuthorization(selectedId);
      setFeedback("Autorização de imagem revogada.");
      await loadDetail(selectedId);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  const handleQuickEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedId || !quickPastoralId) return;
    setSaving(true);
    setError(null);
    try {
      const res = await enrollmentsApi.enroll({
        recipientId: selectedId,
        pastoralId: Number(quickPastoralId),
      });
      setFeedback(
        res.status === "ATIVO"
          ? "Inscrito como ATIVO na pastoral."
          : `Adicionado à fila de espera (posição ${res.queuePosition}).`
      );
      setQuickPastoralId("");
      await loadDetail(selectedId);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const filtered = recipients.filter((r) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      getName(r).toLowerCase().includes(q) ||
      (getCpf(r) ?? "").toLowerCase().includes(q) ||
      String(r.data.userId).includes(q)
    );
  });

  return (
    <div>
      <SectionHeader
        title="Beneficiários"
        subtitle="Cadastro unificado (RN01/RN12), foto e uso de imagem (RN13), consentimento WhatsApp (RN18) e histórico completo"
        actions={
          <button type="button" onClick={openCreate} className={primaryBtnClass}>
            <Plus className="w-4 h-4" />
            <span>Novo Beneficiário</span>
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
        <LoadingState label="Carregando beneficiários..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome, CPF ou nº de cadastro..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
              />
            </div>

            {filtered.length === 0 ? (
              <EmptyState title="Nenhum beneficiário encontrado" />
            ) : (
              <div className="space-y-2.5 max-h-[70vh] overflow-y-auto pr-1">
                {filtered.map((view) => {
                  const id = view.data.userId;
                  const active = selectedId === id;
                  return (
                    <div
                      key={id}
                      onClick={() => setSelectedId(id)}
                      className={`p-4 bg-white rounded-2xl border transition-all cursor-pointer ${
                        active ? "border-[#1b2a56] ring-2 ring-[#1b2a56]/10" : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <span className="text-[11px] font-bold text-slate-400">#{id}</span>
                          <h3 className="text-sm font-bold text-slate-900">{getName(view)}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">
                            CPF: {getCpf(view) ?? "Não informado"}
                          </p>
                          <p className="text-xs text-slate-500 truncate max-w-xs">
                            {getAddress(view) ?? "Endereço não informado"}
                          </p>
                        </div>
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <button type="button" onClick={() => openEdit(id)} className={secondaryBtnClass}>
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          {isCoordinator && (
                            <button type="button" onClick={() => handleDelete(id)} className={dangerBtnClass}>
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-2.5">
                        {view.visibility === "FULL" && view.data.vulnerabilityRisk && (
                          <Badge
                            tone={
                              view.data.vulnerabilityRisk === "ALTO"
                                ? "rose"
                                : view.data.vulnerabilityRisk === "MEDIO"
                                ? "amber"
                                : "emerald"
                            }
                          >
                            Risco {RISK_LABELS[view.data.vulnerabilityRisk]}
                          </Badge>
                        )}
                        <Badge tone={view.data.whatsappConsentAt ? "emerald" : "slate"}>
                          WhatsApp: {view.data.whatsappConsentAt ? "Autorizado" : "Não autorizado"}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="lg:col-span-7">
            {!selectedId ? (
              <EmptyState title="Selecione um beneficiário" description="Clique em um beneficiário à esquerda para ver foto, autorizações, inscrições, atendimentos e revisões." />
            ) : loadingDetail || !selectedDetail ? (
              <LoadingState label="Carregando ficha do beneficiário..." />
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                  <div>
                    <span className="text-xs font-bold text-slate-400">Cadastro #{selectedDetail.data.userId}</span>
                    <h2 className="text-lg font-bold text-[#1a2d5a]">{getName(selectedDetail)}</h2>
                    <div className="text-xs text-slate-600 mt-1 space-y-0.5">
                      <p>CPF: {getCpf(selectedDetail) ?? "—"} • Endereço: {getAddress(selectedDetail) ?? "—"}</p>
                      {selectedDetail.visibility === "FULL" && (
                        <>
                          <p>
                            Tel.: {selectedDetail.data.user.phone ?? "—"} • E-mail: {selectedDetail.data.user.email ?? "—"} • Família #{selectedDetail.data.familyId}
                          </p>
                          <p>
                            Renda Individual: {formatCurrency(selectedDetail.data.individualIncome)} • Situação:{" "}
                            {selectedDetail.data.vulnerabilityStatus ?? "—"}
                          </p>
                          {selectedDetail.data.notes && (
                            <p className="text-slate-500">Obs.: {selectedDetail.data.notes}</p>
                          )}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        handleToggleWhatsappConsent(
                          selectedDetail.data.userId,
                          selectedDetail.data.whatsappConsentAt === null
                        )
                      }
                      className={secondaryBtnClass}
                    >
                      <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                      <span>
                        {selectedDetail.data.whatsappConsentAt
                          ? "Revogar WhatsApp"
                          : "Autorizar WhatsApp"}
                      </span>
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      ["photo", "Foto & Imagem"],
                      ["enrollments", `Inscrições (${recEnrollments.length})`],
                      ["attendances", `Atendimentos (${recAttendances.length})`],
                      ["reviews", `Revisões (${recReviews.length})`],
                      ["referrals", `Encaminhamentos (${recReferrals.length})`],
                    ] as [DetailTab, string][]
                  ).map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDetailTab(key)}
                      className={detailTab === key ? primaryBtnClass : secondaryBtnClass}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                {detailTab === "photo" && imageStatus && (
                  <div className="space-y-4">
                    <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row gap-4 items-start">
                      <div className="w-28 h-28 rounded-xl bg-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                        {photoUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={photoUrl} alt="Foto do beneficiário" className="w-full h-full object-cover" />
                        ) : (
                          <Camera className="w-8 h-8 text-slate-400" />
                        )}
                      </div>
                      <div className="space-y-2 flex-1 text-xs">
                        <div className="flex flex-wrap gap-1.5">
                          <Badge tone={imageStatus.hasPhoto ? "emerald" : "slate"}>
                            {imageStatus.hasPhoto ? "Com foto cadastrada" : "Sem foto"}
                          </Badge>
                          <Badge tone={imageStatus.photoAllowed ? "blue" : "amber"}>
                            {imageStatus.photoAllowed ? "Uso de foto liberado" : "Uso bloqueado (RN13)"}
                          </Badge>
                        </div>
                        {imageStatus.blockedReason && (
                          <p className="text-amber-800 font-medium">{imageStatus.blockedReason}</p>
                        )}
                        <div className="flex flex-wrap gap-2 pt-1">
                          <label className={`${primaryBtnClass} ${uploadingPhoto ? "opacity-50 pointer-events-none" : ""}`}>
                            <Upload className="w-3.5 h-3.5" />
                            <span>{uploadingPhoto ? "Enviando..." : "Enviar Foto (JPG/PNG/WebP)"}</span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="hidden"
                              onChange={handleUploadPhoto}
                            />
                          </label>
                          {isCoordinator && imageStatus.hasPhoto && (
                            <button type="button" onClick={handleDeletePhoto} className={dangerBtnClass}>
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remover Foto</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="p-4 rounded-xl border border-slate-200 space-y-3">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold text-[#1a2d5a] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4" />
                          <span>Autorização de Uso de Imagem (Menores / Responsável Legal)</span>
                        </h3>
                        {imageStatus.authorization.authorizedAt && (
                          <button type="button" onClick={handleRevokeImageAuth} className={dangerBtnClass}>
                            Revogar Autorização
                          </button>
                        )}
                      </div>
                      {imageStatus.authorization.authorizedAt ? (
                        <p className="text-xs text-slate-600">
                          Autorizado por <strong>{imageStatus.authorization.authorizedBy}</strong> em{" "}
                          {formatDate(imageStatus.authorization.authorizedAt)} — válido até{" "}
                          <strong>{formatDate(imageStatus.authorization.expiresAt)}</strong>.
                        </p>
                      ) : (
                        <p className="text-xs text-slate-500">Nenhuma autorização de imagem ativa registrada.</p>
                      )}
                      <form onSubmit={handleSetImageAuth} className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                        <input
                          type="text"
                          required
                          minLength={2}
                          value={authBy}
                          onChange={(e) => setAuthBy(e.target.value)}
                          placeholder="Nome do responsável legal"
                          className={`${inputClass} sm:col-span-2`}
                        />
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min={1}
                            max={24}
                            value={authMonths}
                            onChange={(e) => setAuthMonths(e.target.value)}
                            className="w-20 px-2.5 py-2 rounded-xl border border-slate-300 text-sm"
                            title="Meses de validade"
                          />
                          <button type="submit" disabled={saving} className={primaryBtnClass}>
                            Autorizar
                          </button>
                        </div>
                      </form>
                    </div>
                  </div>
                )}

                {detailTab === "enrollments" && (
                  <div className="space-y-3">
                    <form onSubmit={handleQuickEnroll} className="flex flex-wrap gap-2">
                      <select
                        required
                        value={quickPastoralId}
                        onChange={(e) => setQuickPastoralId(e.target.value)}
                        className="flex-1 px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                      >
                        <option value="">Inscrever em uma pastoral...</option>
                        {pastorals
                          .filter((p) => p.enrollmentMode !== "FREE_DEMAND")
                          .map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
                          ))}
                      </select>
                      <button type="submit" disabled={saving} className={primaryBtnClass}>Inscrever</button>
                    </form>
                    {recEnrollments.length === 0 ? (
                      <EmptyState title="Sem inscrições" />
                    ) : (
                      recEnrollments.map((enr) => (
                        <div key={enr.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                          <div>
                            <p className="font-bold text-slate-800">{pastoralName(enr.pastoralId)}</p>
                            <p className="text-slate-500">
                              {ENROLLMENT_STATUS_LABELS[enr.status]}
                              {enr.queuePosition ? ` (Fila #${enr.queuePosition})` : ""} • Desde {formatDate(enr.enrolledAt)}
                            </p>
                          </div>
                          {isCoordinator && enr.status !== "ENCERRADO" && (
                            <button
                              type="button"
                              onClick={async () => {
                                await enrollmentsApi.close(enr.id);
                                await loadDetail(selectedId);
                              }}
                              className={dangerBtnClass}
                            >
                              Encerrar
                            </button>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {detailTab === "attendances" && (
                  <div className="space-y-2.5">
                    {recAttendances.length === 0 ? (
                      <EmptyState title="Sem atendimentos registrados" />
                    ) : (
                      recAttendances.map((srv) => (
                        <div key={srv.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                          <div>
                            <p className="font-bold text-slate-800">
                              Atendimento #{srv.id} (Atividade #{srv.activityId})
                            </p>
                            <p className="text-slate-500">{formatDateTime(srv.serviceDate)}</p>
                            {srv.notes && <p className="text-slate-600 mt-0.5">{srv.notes}</p>}
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge tone={srv.status === "CONFIRMADO" ? "emerald" : "amber"}>
                              {SERVICE_STATUS_LABELS[srv.status]}
                            </Badge>
                            {!srv.deliveryConfirmedAt && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await attendancesApi.confirmDelivery(srv.id);
                                  await loadDetail(selectedId);
                                }}
                                className={secondaryBtnClass}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                                <span>Entrega</span>
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {detailTab === "reviews" && (
                  <div className="space-y-2.5">
                    {recReviews.length === 0 ? (
                      <EmptyState title="Nenhuma revisão de elegibilidade registrada" />
                    ) : (
                      recReviews.map((rev) => (
                        <div key={rev.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-slate-800">{formatDate(rev.reviewedAt)}</span>
                            <Badge
                              tone={
                                rev.result === "ELEGIVEL"
                                  ? "emerald"
                                  : rev.result === "INELEGIVEL"
                                  ? "rose"
                                  : "amber"
                              }
                            >
                              {ELIGIBILITY_LABELS[rev.result]}
                            </Badge>
                          </div>
                          <p className="text-slate-500 mt-1">
                            Visita domiciliar: {rev.homeVisit ? "Sim" : "Não"}
                          </p>
                          {rev.observations && <p className="text-slate-700 mt-1">{rev.observations}</p>}
                        </div>
                      ))
                    )}
                  </div>
                )}

                {detailTab === "referrals" && (
                  <div className="space-y-2.5">
                    {recReferrals.length === 0 ? (
                      <EmptyState title="Sem encaminhamentos" />
                    ) : (
                      recReferrals.map((ref) => (
                        <div key={ref.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2 text-xs">
                          <div>
                            <p className="font-bold text-slate-800">
                              {ref.fromPastoralName} → {ref.toPastoralName}
                            </p>
                            <p className="text-slate-500">{formatDate(ref.createdAt)} {ref.reason ? `• ${ref.reason}` : ""}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge tone={ref.status === "ATENDIDO" ? "emerald" : ref.status === "PENDENTE" ? "amber" : "slate"}>
                              {REFERRAL_STATUS_LABELS[ref.status]}
                            </Badge>
                            {ref.status === "PENDENTE" && (
                              <button
                                type="button"
                                onClick={async () => {
                                  await referralsApi.cancel(ref.id);
                                  await loadDetail(selectedId);
                                }}
                                className={secondaryBtnClass}
                              >
                                <XCircle className="w-3.5 h-3.5 text-rose-600" />
                              </button>
                            )}
                          </div>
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
        open={formOpen}
        title={editingId ? `Editar Beneficiário #${editingId}` : "Novo Beneficiário"}
        onClose={() => {
          setFormOpen(false);
          setDuplicateCandidates(null);
        }}
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitRecipient(false);
          }}
          className="space-y-3.5"
        >
          {duplicateCandidates && (
            <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-300 text-xs text-amber-900 space-y-2">
              <p className="font-bold">Possível duplicidade detectada (RN12):</p>
              <ul className="list-disc pl-4 space-y-0.5">
                {duplicateCandidates.map((c) => (
                  <li key={c.userId}>
                    #{c.userId} — {c.name} (Nasc.: {formatDate(c.birthDate)})
                  </li>
                ))}
              </ul>
              <button
                type="button"
                disabled={saving}
                onClick={() => submitRecipient(true)}
                className={primaryBtnClass}
              >
                Confirmar: é outra pessoa, cadastrar mesmo assim
              </button>
            </div>
          )}

          <div>
            <label className={labelClass}>Nome Completo *</label>
            <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
          </div>

          {!editingId && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>CPF (opcional se informar nascimento)</label>
                <input type="text" value={cpf} onChange={(e) => setCpf(e.target.value)} placeholder="000.000.000-00" className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Data de Nascimento</label>
                <input type="date" value={birthDate} onChange={(e) => setBirthDate(e.target.value)} className={inputClass} />
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Família *</label>
              <select required={!editingId} value={familyId} onChange={(e) => setFamilyId(e.target.value)} className={inputClass}>
                <option value="">Selecione uma família...</option>
                {families.map((f) => (
                  <option key={f.data.id} value={f.data.id}>
                    #{f.data.id} — {f.data.responsibleName}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Celular / WhatsApp</label>
              <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="(81) 99999-9999" className={inputClass} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>E-mail</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} />
            </div>
            <div>
              <label className={labelClass}>Endereço</label>
              <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} />
            </div>
          </div>

          {(isFullVisibility || !editingId) && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Nível de Risco</label>
                  <select
                    value={vulnerabilityRisk}
                    onChange={(e) => setVulnerabilityRisk(e.target.value as "" | VulnerabilityRisk)}
                    className={inputClass}
                  >
                    <option value="">Não classificado</option>
                    <option value="BAIXO">Baixo</option>
                    <option value="MEDIO">Médio</option>
                    <option value="ALTO">Alto</option>
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Renda Individual (R$)</label>
                  <input
                    type="number"
                    step="0.01"
                    min={0}
                    value={individualIncome}
                    onChange={(e) => setIndividualIncome(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Situação de Vulnerabilidade</label>
                <input
                  type="text"
                  value={vulnerabilityStatus}
                  onChange={(e) => setVulnerabilityStatus(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Observações</label>
                <textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} className={inputClass} />
              </div>
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setFormOpen(false)} className={secondaryBtnClass}>Cancelar</button>
            <button type="submit" disabled={saving} className={primaryBtnClass}>
              {saving ? "Salvando..." : "Salvar Beneficiário"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
