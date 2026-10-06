"use client";

import React, { useState } from "react";
import Header from "../Header";

interface LoginScreenProps {
  onNavigate: (screen: string) => void;
  onLoginSuccess?: () => void;
}

export default function LoginScreen({ onNavigate, onLoginSuccess }: LoginScreenProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password.trim()) {
      setError("Por favor, preencha todos os campos.");
      return;
    }
    setError("");
    if (onLoginSuccess) {
      onLoginSuccess();
    } else {
      onNavigate("home");
    }
  };

  return (
    <div className="flex flex-col min-h-full bg-white">
      <Header />

      <div className="flex-1 px-8 pt-8 pb-10 flex flex-col justify-center max-w-sm mx-auto w-full">
        <h1 className="text-2xl font-bold text-center text-[#1a2d5a] mb-8 tracking-tight">
          Login
        </h1>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="p-2.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg text-center animate-fadeIn">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Usuário:
            </label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Digite seu usuário ou e-mail"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1a2d5a]/20 focus:border-[#1a2d5a] transition-all"
            />
          </div>

          <div className="flex flex-col gap-1.5">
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

          <button
            type="submit"
            className="w-full mt-3 py-3 px-6 rounded-full bg-[#1b2a56] hover:bg-[#162347] active:scale-[0.98] text-white font-semibold text-base shadow-sm transition-all cursor-pointer text-center"
          >
            Entrar
          </button>
        </form>

        <div className="mt-8 flex flex-col items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => onNavigate("recuperacao")}
            className="text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer"
          >
            Esqueceu sua senha?
          </button>

          <button
            type="button"
            onClick={() => onNavigate("cadastro")}
            className="text-blue-600 hover:text-blue-800 hover:underline font-medium transition-colors cursor-pointer"
          >
            Cadastrar usuário
          </button>
        </div>
      </div>
    </div>
  );
}
