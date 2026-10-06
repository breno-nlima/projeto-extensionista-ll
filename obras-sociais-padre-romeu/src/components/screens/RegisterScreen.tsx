"use client";

import React, { useState } from "react";
import Header from "../Header";

interface RegisterScreenProps {
  onNavigate: (screen: string) => void;
}

export default function RegisterScreen({ onNavigate }: RegisterScreenProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password || !confirmPassword) {
      setError("Por favor, preencha todos os campos.");
      return;
    }
    if (password !== confirmPassword) {
      setError("As senhas informadas não coincidem.");
      return;
    }
    setError("");
    // Avança para tela de seleção de tipo de usuário
    onNavigate("selecao");
  };

  return (
    <div className="flex flex-col min-h-full bg-white">
      <Header showBack onBack={() => onNavigate("login")} />

      <div className="flex-1 px-8 pt-6 pb-10 flex flex-col justify-center max-w-sm mx-auto w-full">
        <h1 className="text-xl font-bold text-center text-[#1a2d5a] mb-6 tracking-tight">
          Cadastro de usuário
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          {error && (
            <div className="p-2.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg text-center animate-fadeIn">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-700">
              Email:
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Digite seu e-mail"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1a2d5a]/20 focus:border-[#1a2d5a] transition-all"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-700">
              Senha:
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Digite sua senha"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1a2d5a]/20 focus:border-[#1a2d5a] transition-all"
            />
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-semibold text-slate-700">
              Confirmar senha:
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirme sua senha"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1a2d5a]/20 focus:border-[#1a2d5a] transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full mt-3 py-3 px-6 rounded-full bg-[#1b2a56] hover:bg-[#162347] active:scale-[0.98] text-white font-bold text-sm tracking-wider shadow-sm transition-all cursor-pointer text-center uppercase"
          >
            SALVAR
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => onNavigate("login")}
            className="text-xs text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer"
          >
            Já tenho uma conta
          </button>
        </div>
      </div>
    </div>
  );
}
