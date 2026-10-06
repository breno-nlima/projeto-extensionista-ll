"use client";

import React from "react";
import Header from "../Header";
import { Heart, Sun, Handshake, GraduationCap, Target, Eye } from "lucide-react";

interface AboutScreenProps {
  onNavigate: (screen: string) => void;
}

export default function AboutScreen({ onNavigate }: AboutScreenProps) {
  const values = [
    { label: "Acolhimento", icon: Heart },
    { label: "Esperança", icon: Sun },
    { label: "Solidariedade", icon: Handshake },
    { label: "Educação", icon: GraduationCap },
  ];

  return (
    <div className="flex flex-col min-h-full bg-white">
      <Header showBack onBack={() => onNavigate("home")} />

      <div className="flex-1 px-5 pt-4 pb-10 max-w-sm mx-auto w-full flex flex-col items-center text-center">
        <h1 className="text-xl font-bold text-[#1a2d5a] mb-2 tracking-tight">
          Sobre
        </h1>

        <h2 className="text-base font-bold text-slate-800 mb-3">
          Quem Somos?
        </h2>

        {/* Nome da entidade e descrição institucional idêntica ao Figma */}
        <div className="mb-6">
          <p className="text-xs font-semibold text-[#1a2d5a] mb-2">
            Obras Sociais Padre Romeu da Fonte
          </p>
          <p className="text-xs text-slate-600 leading-relaxed text-justify px-1">
            Somos uma entidade filantrópica sem fins lucrativos, mantida pelo voluntariado
            e doações comunitárias. Temos a missão de promover o bem-estar e a dignidade de pessoas
            em situação de vulnerabilidade social, com base em princípios cristãos, transformando vidas
            e construindo uma sociedade mais justa e fraterna.
          </p>
        </div>

        {/* 4 Pilares de Valores com ícones */}
        <div className="grid grid-cols-4 gap-2 w-full mb-6">
          {values.map((val, idx) => {
            const Icon = val.icon;
            return (
              <div
                key={idx}
                className="flex flex-col items-center gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200/80"
              >
                <div className="w-8 h-8 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-[#1b2a56]">
                  <Icon className="w-4 h-4 stroke-[2]" />
                </div>
                <span className="text-[10px] font-semibold text-slate-700 tracking-tight">
                  {val.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Missão e Visão */}
        <div className="grid grid-cols-2 gap-3 w-full">
          {/* Missão */}
          <div className="p-3.5 rounded-2xl border border-slate-200 bg-white text-left shadow-xs">
            <div className="flex items-center gap-1.5 text-[#1a2d5a] font-bold text-xs mb-1.5">
              <Target className="w-4 h-4" />
              <span>Missão</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Acolher famílias vulneráveis promovendo dignidade, saúde básica e desenvolvimento social.
            </p>
          </div>

          {/* Visão */}
          <div className="p-3.5 rounded-2xl border border-slate-200 bg-white text-left shadow-xs">
            <div className="flex items-center gap-1.5 text-[#1a2d5a] font-bold text-xs mb-1.5">
              <Eye className="w-4 h-4" />
              <span>Visão</span>
            </div>
            <p className="text-[11px] text-slate-600 leading-relaxed">
              Ser referência em ação comunitária, amor fraterno e transformação social no Recife.
            </p>
          </div>
        </div>

        {/* Botão de Conhecer / Contato */}
        <div className="mt-6 w-full">
          <button
            type="button"
            onClick={() => onNavigate("contato")}
            className="w-full py-2.5 px-4 rounded-xl bg-[#1b2a56] hover:bg-[#162347] text-white text-xs font-semibold cursor-pointer transition-all shadow-xs"
          >
            Fale Conosco / Venha nos Visitar
          </button>
        </div>
      </div>
    </div>
  );
}
