"use client";

import React from "react";
import { Users, Heart, Stethoscope, Clock, Target, Eye } from "lucide-react";

export default function DesktopHero() {
  const metrics = [
    {
      value: "1000+",
      label: "Famílias Assistidas",
      icon: Heart,
      color: "text-rose-600 bg-rose-50",
    },
    {
      value: "450+",
      label: "Voluntários",
      icon: Users,
      color: "text-blue-600 bg-blue-50",
    },
    {
      value: "20.000+",
      label: "Atendimentos/Ano",
      icon: Stethoscope,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      value: "37+",
      label: "Anos de Serviço",
      icon: Clock,
      color: "text-amber-600 bg-amber-50",
    },
  ];

  return (
    <section id="sobre" className="w-full py-16 lg:py-20 bg-gradient-to-b from-slate-50 via-white to-slate-50 border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        {/* Cabeçalho Quem Somos */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-700 bg-blue-50 px-3.5 py-1 rounded-full mb-3 border border-blue-200/60">
            Quem Somos
          </span>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-[#1a2d5a] tracking-tight mb-6 font-serif">
            Obras Sociais Padre Romeu da Fonte
          </h1>
          <p className="text-base lg:text-lg text-slate-600 leading-relaxed font-normal">
            Em um mundo marcado pela desigualdade, erguemo-nos como faróis de esperança. 
            Nossa missão é promover o bem-estar e a dignidade de pessoas em situação de vulnerabilidade social, 
            com base em princípios cristãos, transformando vidas e construindo uma sociedade mais justa e fraterna.
          </p>
        </div>

        {/* 4 Cards de Métricas em destaque do Figma */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6 mb-12">
          {metrics.map((item, index) => {
            const Icon = item.icon;
            return (
              <div
                key={index}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all text-center flex flex-col items-center group"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-110 ${item.color}`}>
                  <Icon className="w-6 h-6 stroke-[2]" />
                </div>
                <span className="text-2xl lg:text-3xl font-extrabold text-[#1a2d5a] tracking-tight mb-1">
                  {item.value}
                </span>
                <span className="text-xs font-semibold text-slate-600">
                  {item.label}
                </span>
              </div>
            );
          })}
        </div>

        {/* Missão e Visão - Caixas Lado a Lado do Figma */}
        <div className="grid md:grid-cols-2 gap-6">
          {/* Missão */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-blue-100/80 text-blue-800 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#1a2d5a]">Missão</h3>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              Promover o bem-estar e a dignidade de pessoas em situação de vulnerabilidade social com base em princípios cristãos, para transformar vidas e construir uma sociedade mais justa e fraterna.
            </p>
          </div>

          {/* Visão */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-xs hover:border-blue-300 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-lg bg-indigo-100/80 text-indigo-800 flex items-center justify-center">
                <Eye className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-bold text-[#1a2d5a]">Visão</h3>
            </div>
            <p className="text-slate-600 text-sm leading-relaxed">
              Ser reconhecida como uma instituição de referência no apoio e desenvolvimento de ações sociais, promoção à saúde e desenvolvimento da educação, com foco na inclusão, cidadania e solidariedade.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
