"use client";

import React from "react";
import { ExternalLink } from "lucide-react";

interface ODSItem {
  number: string;
  title: string;
  description: string;
  color: string;
  accentBg: string;
}

export default function DesktopODS() {
  const odsList: ODSItem[] = [
    {
      number: "1",
      title: "Erradicação da Pobreza",
      description:
        "Apoio direto a famílias em vulnerabilidade social com fornecimento de alimentação e orientações, além de apoio educacional e promoção à saúde.",
      color: "bg-[#E5243B] text-white",
      accentBg: "border-[#E5243B]/30 hover:border-[#E5243B]",
    },
    {
      number: "2",
      title: "Fome Zero",
      description:
        "Pastoral do Sorriso, Pão e a Ação Social de Segurança alimentar garantem refeições diárias a centenas de pessoas.",
      color: "bg-[#DDA63A] text-white",
      accentBg: "border-[#DDA63A]/30 hover:border-[#DDA63A]",
    },
    {
      number: "3",
      title: "Saúde e Bem-Estar",
      description:
        "Ambulatório social com atendimentos médicos, odontológicos, psicológicos dentre outros, todos gratuitos.",
      color: "bg-[#4C9F38] text-white",
      accentBg: "border-[#4C9F38]/30 hover:border-[#4C9F38]",
    },
    {
      number: "4",
      title: "Educação de Qualidade",
      description:
        "Atividades educativas promovem o desenvolvimento integral de crianças, além de promoção de cursos profissionalizantes para mulheres.",
      color: "bg-[#C5192D] text-white",
      accentBg: "border-[#C5192D]/30 hover:border-[#C5192D]",
    },
    {
      number: "10",
      title: "Redução das Desigualdades",
      description:
        "Pastoral da Pessoa com Deficiência e da Pessoa Idosa promovem inclusão e acessibilidade.",
      color: "bg-[#DD1367] text-white",
      accentBg: "border-[#DD1367]/30 hover:border-[#DD1367]",
    },
    {
      number: "16",
      title: "Paz, Justiça e Instituições Eficazes",
      description:
        "Promoção da dignidade humana, justiça social e diálogo para a paz.",
      color: "bg-[#00689D] text-white",
      accentBg: "border-[#00689D]/30 hover:border-[#00689D]",
    },
  ];

  return (
    <section id="ods" className="w-full py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        {/* Cabeçalho */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="inline-block text-xs uppercase tracking-widest font-bold text-emerald-800 bg-emerald-50 px-3.5 py-1 rounded-full mb-3 border border-emerald-200">
            Compromisso Global
          </span>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-[#1a2d5a] tracking-tight mb-4 font-serif">
            Objetivos de Desenvolvimento Sustentável
          </h2>
          <p className="text-slate-600 text-sm md:text-base leading-relaxed">
            Nossas ações estão alinhadas com os ODS da ONU — a Agenda 2030 para um mundo mais justo, inclusivo e sustentável. Conheça os objetivos que guiam nosso trabalho diário.
          </p>
        </div>

        {/* Grade com os 6 ODS do Figma */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {odsList.map((ods, idx) => (
            <div
              key={idx}
              className={`bg-white p-6 rounded-2xl border-2 transition-all shadow-xs hover:shadow-md flex flex-col justify-between ${ods.accentBg}`}
            >
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <span className={`w-10 h-10 rounded-xl font-black text-lg flex items-center justify-center shrink-0 shadow-xs ${ods.color}`}>
                    {ods.number}
                  </span>
                  <h3 className="font-bold text-slate-850 text-base leading-snug">
                    {ods.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {ods.description}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Link Oficial da ONU */}
        <div className="mt-10 text-center">
          <a
            href="https://brasil.un.org/pt-br/sdgs"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline transition-colors"
          >
            <span>Conheça todos os 17 ODS da ONU</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
