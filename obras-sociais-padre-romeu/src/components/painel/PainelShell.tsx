"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRightLeft,
  BarChart3,
  CalendarDays,
  Home,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Menu,
  MessageSquare,
  Shield,
  UserCog,
  Users,
  X,
} from "lucide-react";
import Logo from "@/components/Logo";
import { authApi } from "@/lib/api/endpoints";
import type { ActorDto } from "@/lib/api/types";
import { ACCESS_LEVEL_LABELS, errorMessage } from "@/lib/api/format";
import { Badge, Banner, LoadingState, inputClass, labelClass, primaryBtnClass } from "./ui";
import OverviewSection, { type PainelTab } from "./OverviewSection";
import RecipientsSection from "./RecipientsSection";
import FamiliesSection from "./FamiliesSection";
import PastoralsSection from "./PastoralsSection";
import ActivitiesSection from "./ActivitiesSection";
import ReviewsReferralsSection from "./ReviewsReferralsSection";
import ReportsSection from "./ReportsSection";
import WhatsappSection from "./WhatsappSection";
import AgentsSection from "./AgentsSection";
import AccountSection from "./AccountSection";

const NAV_ITEMS: { id: PainelTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "overview", label: "Visão Geral", icon: LayoutDashboard },
  { id: "recipients", label: "Beneficiários", icon: Users },
  { id: "families", label: "Famílias e Dependentes", icon: Home },
  { id: "pastorals", label: "Pastorais e Inscrições", icon: Shield },
  { id: "activities", label: "Atividades e Atendimentos", icon: CalendarDays },
  { id: "reviews", label: "Revisões e Encaminhamentos", icon: ArrowRightLeft },
  { id: "reports", label: "Relatórios", icon: BarChart3 },
  { id: "whatsapp", label: "WhatsApp", icon: MessageSquare },
  { id: "agents", label: "Agentes e Auditoria", icon: Users },
  { id: "account", label: "Minha Conta", icon: UserCog },
];

export default function PainelShell() {
  const [actor, setActor] = useState<ActorDto | null>(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState<PainelTab>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Embedded login form when unauthenticated
  const [loginMode, setLoginMode] = useState<"login" | "forgot">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

  const checkSession = async () => {
    setCheckingAuth(true);
    try {
      const me = await authApi.me();
      setActor(me);
    } catch {
      setActor(null);
    } finally {
      setCheckingAuth(false);
    }
  };

  useEffect(() => {
    checkSession();
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setAuthError(null);
    setAuthInfo(null);
    try {
      const logged = await authApi.login({ email: email.trim(), password });
      setActor(logged);
      setPassword("");
    } catch (err) {
      setAuthError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setAuthError(null);
    setAuthInfo(null);
    try {
      await authApi.forgotPassword(email.trim());
      setAuthInfo(
        "Se este e-mail pertencer a um agente cadastrado, enviamos um link de redefinição para sua caixa de entrada."
      );
    } catch (err) {
      setAuthError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await authApi.logout().catch(() => undefined);
    setActor(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <LoadingState label="Verificando sessão..." />
      </div>
    );
  }

  if (!actor) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-3xl shadow-xl border border-slate-200 p-6 sm:p-8">
          <div className="mb-4">
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1a2d5a]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Voltar ao portal institucional</span>
            </Link>
          </div>
          <div className="flex justify-center mb-3">
            <Logo size="md" />
          </div>
          <h1 className="text-2xl font-bold text-center text-[#1a2d5a]">
            {loginMode === "login" ? "Painel da Pastoral" : "Recuperar Senha"}
          </h1>
          <p className="text-xs text-slate-500 text-center mt-1 mb-6">
            {loginMode === "login"
              ? "Entre com suas credenciais de agente pastoral"
              : "Informe seu e-mail para receber o link de redefinição"}
          </p>

          {authError && (
            <div className="mb-4">
              <Banner type="error" message={authError} onClose={() => setAuthError(null)} />
            </div>
          )}
          {authInfo && (
            <div className="mb-4">
              <Banner type="success" message={authInfo} onClose={() => setAuthInfo(null)} />
            </div>
          )}

          {loginMode === "login" ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className={labelClass}>E-mail</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="agente@instituicao.org"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Senha</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className={`${inputClass} pl-10`}
                  />
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setAuthInfo(null);
                  setLoginMode("forgot");
                }}
                className="text-xs text-blue-600 hover:underline font-medium cursor-pointer"
              >
                Esqueci minha senha / Primeiro acesso
              </button>
              <button type="submit" disabled={submitting} className={`${primaryBtnClass} w-full py-3 rounded-full`}>
                {submitting ? "Entrando..." : "Entrar"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleForgot} className="space-y-4">
              <div>
                <label className={labelClass}>E-mail</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="agente@instituicao.org"
                  className={inputClass}
                />
              </div>
              <button
                type="button"
                onClick={() => {
                  setAuthError(null);
                  setAuthInfo(null);
                  setLoginMode("login");
                }}
                className="text-xs text-blue-600 hover:underline font-medium cursor-pointer"
              >
                Voltar ao login
              </button>
              <button type="submit" disabled={submitting} className={`${primaryBtnClass} w-full py-3 rounded-full`}>
                {submitting ? "Enviando..." : "Enviar link por e-mail"}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-white border-b border-slate-200 px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="p-2 rounded-xl border border-slate-200 text-slate-700"
            aria-label="Abrir menu"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold text-[#1a2d5a]">Painel Pastoral</span>
        </div>
        <Badge tone="blue">{ACCESS_LEVEL_LABELS[actor.accessLevel]}</Badge>
      </header>

      {/* Mobile Drawer Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-68 bg-[#162347] text-white flex flex-col transition-transform lg:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="bg-white rounded-xl p-1.5">
              <Logo size="sm" showText={false} />
            </div>
            <div className="leading-tight">
              <p className="text-xs font-bold tracking-wide">Obras Sociais</p>
              <p className="text-[11px] text-blue-200">Painel de Gestão</p>
            </div>
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-4 py-3 border-b border-white/10 text-xs">
          <p className="text-blue-200">Sessão ativa (#{actor.userId})</p>
          <p className="font-bold mt-0.5">{ACCESS_LEVEL_LABELS[actor.accessLevel]}</p>
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setSidebarOpen(false);
                }}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  active
                    ? "bg-white text-[#162347] shadow-xs"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/10 space-y-1.5">
          <Link
            href="/"
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-blue-200 hover:bg-white/10 hover:text-white transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Portal Institucional</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
        {activeTab === "overview" && (
          <OverviewSection actor={actor} onNavigate={(tab) => setActiveTab(tab)} />
        )}
        {activeTab === "recipients" && <RecipientsSection actor={actor} />}
        {activeTab === "families" && <FamiliesSection actor={actor} />}
        {activeTab === "pastorals" && <PastoralsSection actor={actor} />}
        {activeTab === "activities" && <ActivitiesSection actor={actor} />}
        {activeTab === "reviews" && <ReviewsReferralsSection />}
        {activeTab === "reports" && <ReportsSection actor={actor} />}
        {activeTab === "whatsapp" && <WhatsappSection actor={actor} />}
        {activeTab === "agents" && <AgentsSection actor={actor} />}
        {activeTab === "account" && <AccountSection actor={actor} onSignedOut={() => setActor(null)} />}
      </main>
    </div>
  );
}
