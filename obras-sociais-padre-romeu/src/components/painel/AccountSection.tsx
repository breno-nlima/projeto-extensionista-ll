"use client";

import React, { useEffect, useState } from "react";
import { KeyRound, LogOut, Save } from "lucide-react";
import { agentsApi, authApi } from "@/lib/api/endpoints";
import type { ActorDto, AgentFullDto } from "@/lib/api/types";
import { ACCESS_LEVEL_LABELS, errorMessage } from "@/lib/api/format";
import {
  Badge,
  Banner,
  LoadingState,
  SectionHeader,
  dangerBtnClass,
  inputClass,
  labelClass,
  primaryBtnClass,
} from "./ui";

export default function AccountSection({
  actor,
  onSignedOut,
}: {
  actor: ActorDto;
  onSignedOut: () => void;
}) {
  const [profile, setProfile] = useState<AgentFullDto | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [role, setRole] = useState("");
  const [areaOfWork, setAreaOfWork] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setLoading(true);
    agentsApi
      .getById(actor.userId)
      .then((view) => {
        if (view.visibility === "FULL") {
          setProfile(view.data);
          setName(view.data.user.name);
          setPhone(view.data.user.phone ?? "");
          setAddress(view.data.user.address ?? "");
          setRole(view.data.role ?? "");
          setAreaOfWork(view.data.areaOfWork ?? "");
        }
      })
      .catch((err) => setError(errorMessage(err)))
      .finally(() => setLoading(false));
  }, [actor.userId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setError(null);
    setFeedback(null);
    try {
      await agentsApi.update(actor.userId, {
        name: name.trim() || undefined,
        phone: phone.trim() || undefined,
        address: address.trim() || undefined,
        role: role.trim() || undefined,
        areaOfWork: areaOfWork.trim() || undefined,
      });
      setFeedback("Seus dados foram atualizados com sucesso.");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setFeedback(null);
    if (newPassword.length < 8) {
      setError("A nova senha precisa ter pelo menos 8 caracteres.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("As novas senhas não coincidem.");
      return;
    }
    setSavingPassword(true);
    try {
      await authApi.changePassword({ currentPassword, newPassword });
      setFeedback("Senha alterada com sucesso! Por segurança, faça login novamente.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setTimeout(() => {
        onSignedOut();
      }, 1400);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await authApi.logout().catch(() => undefined);
    onSignedOut();
  };

  return (
    <div>
      <SectionHeader
        title="Minha Conta"
        subtitle="Gerencie seu perfil de agente e altere sua senha de acesso"
        actions={
          <button type="button" onClick={handleLogout} className={dangerBtnClass}>
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair do Sistema</span>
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
        <LoadingState label="Carregando seu perfil..." />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-base font-bold text-[#1a2d5a]">Meus Dados</h2>
                <p className="text-xs text-slate-500">
                  E-mail de login: <strong>{profile?.user.email ?? "—"}</strong>
                </p>
              </div>
              <Badge tone="blue">{ACCESS_LEVEL_LABELS[actor.accessLevel]}</Badge>
            </div>
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              <div>
                <label className={labelClass}>Nome</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Telefone</label>
                  <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} />
                </div>
                <div>
                  <label className={labelClass}>Função</label>
                  <input type="text" value={role} onChange={(e) => setRole(e.target.value)} className={inputClass} />
                </div>
              </div>
              <div>
                <label className={labelClass}>Área de Atuação</label>
                <input type="text" value={areaOfWork} onChange={(e) => setAreaOfWork(e.target.value)} className={inputClass} />
              </div>
              <div>
                <label className={labelClass}>Endereço</label>
                <input type="text" value={address} onChange={(e) => setAddress(e.target.value)} className={inputClass} />
              </div>
              <button type="submit" disabled={savingProfile} className={primaryBtnClass}>
                <Save className="w-3.5 h-3.5" />
                <span>{savingProfile ? "Salvando..." : "Salvar Alterações"}</span>
              </button>
            </form>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
            <h2 className="text-base font-bold text-[#1a2d5a] flex items-center gap-2 mb-1">
              <KeyRound className="w-4 h-4" />
              <span>Alterar Senha</span>
            </h2>
            <p className="text-xs text-slate-500 mb-4">
              Ao alterar sua senha, todas as sessões ativas serão encerradas por segurança.
            </p>
            <form onSubmit={handleChangePassword} className="space-y-3.5">
              <div>
                <label className={labelClass}>Senha Atual *</label>
                <input
                  type="password"
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Nova Senha (mín. 8 caracteres) *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Confirmar Nova Senha *</label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={inputClass}
                />
              </div>
              <button type="submit" disabled={savingPassword} className={primaryBtnClass}>
                <KeyRound className="w-3.5 h-3.5" />
                <span>{savingPassword ? "Alterando..." : "Atualizar Senha"}</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
