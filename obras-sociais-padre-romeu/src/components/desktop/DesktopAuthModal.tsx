"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Logo from "../Logo";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Lock, Mail, X } from "lucide-react";
import { authApi } from "@/lib/api/endpoints";
import { errorMessage } from "@/lib/api/format";

export type AuthView = "login" | "recuperacao";

interface DesktopAuthModalProps {
  initialView: AuthView;
  isOpen: boolean;
  onClose: () => void;
  onAuthenticated?: () => void;
}

export default function DesktopAuthModal({
  initialView,
  isOpen,
  onClose,
  onAuthenticated,
}: DesktopAuthModalProps) {
  const router = useRouter();
  const [currentView, setCurrentView] = useState<AuthView>(initialView);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [emailRecovery, setEmailRecovery] = useState("");

  useEffect(() => {
    if (isOpen) {
      setCurrentView(initialView);
      setErrorMsg(null);
      setSuccessMsg(null);
    }
  }, [isOpen, initialView]);

  if (!isOpen) return null;

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await authApi.login({ email: email.trim(), password });
      setSuccessMsg("Login realizado com sucesso! Redirecionando para o painel...");
      onAuthenticated?.();
      setTimeout(() => {
        onClose();
        router.push("/painel");
      }, 600);
    } catch (err) {
      setErrorMsg(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      await authApi.forgotPassword(emailRecovery.trim());
      setSuccessMsg(
        "Se este e-mail estiver cadastrado como agente, enviamos um link de redefinição válido por 1 hora."
      );
      setEmailRecovery("");
    } catch (err) {
      setErrorMsg(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fadeIn">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-y-auto flex flex-col p-6 sm:p-8">
        <button
          onClick={onClose}
          type="button"
          className="absolute top-5 right-5 p-2 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-all cursor-pointer"
          title="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        {errorMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span>{successMsg}</span>
          </div>
        )}

        {currentView === "login" && (
          <div className="flex flex-col">
            <div className="flex justify-center mb-3">
              <Logo size="md" />
            </div>

            <h2 className="text-2xl font-bold text-center text-[#1a2d5a] mb-1">
              Área da Pastoral
            </h2>
            <p className="text-xs text-slate-500 text-center mb-6">
              Acesso exclusivo para agentes, equipe médica e coordenadores
            </p>

            <form onSubmit={handleLogin} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">E-mail</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="seu.email@instituicao.org"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">Senha</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Digite sua senha"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between text-xs mt-1">
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg(null);
                    setSuccessMsg(null);
                    setCurrentView("recuperacao");
                  }}
                  className="text-blue-600 hover:underline font-medium cursor-pointer"
                >
                  Esqueci minha senha / Primeiro acesso
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 rounded-full bg-[#1b2a56] hover:bg-[#162347] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? "Entrando..." : "Entrar no Painel"}</span>
              </button>

              <p className="text-[11px] text-slate-500 text-center mt-2 leading-relaxed">
                Novas contas de agentes são cadastradas pela coordenação, que envia um link de
                convite por e-mail para definição de senha.
              </p>
            </form>
          </div>
        )}

        {currentView === "recuperacao" && (
          <div className="flex flex-col">
            <div className="flex items-center mb-4">
              <button
                type="button"
                onClick={() => {
                  setErrorMsg(null);
                  setSuccessMsg(null);
                  setCurrentView("login");
                }}
                className="flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#1a2d5a] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Voltar ao login</span>
              </button>
            </div>

            <div className="flex justify-center mb-3">
              <Logo size="md" />
            </div>

            <h2 className="text-2xl font-bold text-center text-[#1a2d5a] mb-2">
              Redefinir senha
            </h2>
            <p className="text-xs text-slate-500 text-center mb-6">
              Informe seu e-mail de agente para receber um link seguro de definição de senha.
            </p>

            <form onSubmit={handleForgotPassword} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-xs font-semibold text-slate-700">E-mail</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={emailRecovery}
                    onChange={(e) => setEmailRecovery(e.target.value)}
                    placeholder="seu.email@instituicao.org"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3 rounded-full bg-[#1b2a56] hover:bg-[#162347] disabled:opacity-60 text-white font-bold text-sm shadow-md transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-2"
              >
                {loading && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{loading ? "Enviando..." : "Enviar link por e-mail"}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
