"use client";

import React, { useState } from "react";
import Header from "../Header";

interface RecoveryScreenProps {
  onNavigate: (screen: string) => void;
  onSetRecoveryEmail?: (email: string) => void;
}

export default function RecoveryScreen({ onNavigate, onSetRecoveryEmail }: RecoveryScreenProps) {
  const [email, setEmail] = useState("romeu_fonte@gmail.com");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) {
      setError("Por favor, digite um e-mail válido.");
      return;
    }
    setError("");
    if (onSetRecoveryEmail) onSetRecoveryEmail(email);
    onNavigate("verificacao");
  };

  return (
    <div className="flex flex-col min-h-full bg-white">
      <Header showBack onBack={() => onNavigate("login")} />

      <div className="flex-1 px-8 pt-6 pb-10 flex flex-col justify-center max-w-sm mx-auto w-full">
        <h1 className="text-xl font-bold text-center text-[#1a2d5a] mb-4 tracking-tight">
          Recuperação de senha
        </h1>

        <p className="text-xs text-slate-600 text-center leading-relaxed mb-6 px-1">
          Para recuperar sua senha, digite o e-mail cadastrado durante o seu cadastro no{" "}
          <strong className="text-slate-800 font-semibold">Obras Sociais Pe. Romeu da Fonte</strong>{" "}
          que enviaremos um código para o seu e-mail
        </p>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {error && (
            <div className="p-2.5 text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg text-center animate-fadeIn">
              {error}
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-700">
              Email:
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              className="w-full px-3.5 py-2.5 text-sm text-slate-800 bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#1a2d5a]/20 focus:border-[#1a2d5a] transition-all"
            />
          </div>

          <button
            type="submit"
            className="w-full mt-3 py-3 px-6 rounded-full bg-[#1b2a56] hover:bg-[#162347] active:scale-[0.98] text-white font-semibold text-sm shadow-sm transition-all cursor-pointer text-center"
          >
            Recuperar senha
          </button>
        </form>

        <div className="mt-8 text-center">
          <button
            type="button"
            onClick={() => onNavigate("login")}
            className="text-xs text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer"
          >
            Voltar para o login
          </button>
        </div>
      </div>
    </div>
  );
}
