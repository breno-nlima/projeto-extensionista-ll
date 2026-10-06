"use client";

import React, { useState } from "react";
import Header from "../Header";
import { Check } from "lucide-react";

interface UserTypeScreenProps {
  onNavigate: (screen: string) => void;
  onFinishRegistration?: (selectedType: string) => void;
}

export default function UserTypeScreen({ onNavigate, onFinishRegistration }: UserTypeScreenProps) {
  const [selected, setSelected] = useState<"beneficiario" | "pastoral">("beneficiario");
  const [success, setSuccess] = useState(false);

  const handleFinish = () => {
    setSuccess(true);
    setTimeout(() => {
      if (onFinishRegistration) {
        onFinishRegistration(selected);
      }
      onNavigate("home");
    }, 800);
  };

  return (
    <div className="flex flex-col min-h-full bg-white">
      <Header showBack onBack={() => onNavigate("cadastro")} />

      <div className="flex-1 px-8 pt-6 pb-10 flex flex-col justify-center max-w-sm mx-auto w-full">
        <h1 className="text-xl font-bold text-center text-[#1a2d5a] mb-8 tracking-tight">
          Seleção de usuário
        </h1>

        <div className="flex flex-col gap-3 mb-8">
          <span className="text-xs font-semibold text-slate-700">
            Você é:
          </span>

          {/* Opção 1: Beneficiário */}
          <button
            type="button"
            onClick={() => setSelected("beneficiario")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left cursor-pointer ${
              selected === "beneficiario"
                ? "border-[#1b2a56] bg-blue-50/50 shadow-sm"
                : "border-slate-300 hover:border-slate-400 bg-white"
            }`}
          >
            <div
              className={`w-5 h-5 rounded flex items-center justify-center transition-all ${
                selected === "beneficiario"
                  ? "bg-[#1b2a56] text-white"
                  : "border border-slate-400 bg-white"
              }`}
            >
              {selected === "beneficiario" && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
            <span className="text-sm font-semibold text-slate-800">
              Beneficiário
            </span>
          </button>

          {/* Opção 2: Pastoral */}
          <button
            type="button"
            onClick={() => setSelected("pastoral")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border transition-all text-left cursor-pointer ${
              selected === "pastoral"
                ? "border-[#1b2a56] bg-blue-50/50 shadow-sm"
                : "border-slate-300 hover:border-slate-400 bg-white"
            }`}
          >
            <div
              className={`w-5 h-5 rounded flex items-center justify-center transition-all ${
                selected === "pastoral"
                  ? "bg-[#1b2a56] text-white"
                  : "border border-slate-400 bg-white"
              }`}
            >
              {selected === "pastoral" && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
            <span className="text-sm font-semibold text-slate-800">
              Pastoral
            </span>
          </button>
        </div>

        {success && (
          <div className="p-2.5 mb-4 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg text-center animate-fadeIn">
            Cadastro finalizado com sucesso! Redirecionando...
          </div>
        )}

        <button
          type="button"
          onClick={handleFinish}
          className="w-full py-3 px-6 rounded-full bg-[#1b2a56] hover:bg-[#162347] active:scale-[0.98] text-white font-semibold text-sm shadow-sm transition-all cursor-pointer text-center"
        >
          Finalizar Cadastro
        </button>
      </div>
    </div>
  );
}
