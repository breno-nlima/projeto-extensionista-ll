"use client";

import React from "react";
import Image from "next/image";
import DesktopPlaceholderImage from "./DesktopPlaceholderImage";
import { Quote, Calendar, Award } from "lucide-react";

export default function DesktopMemoriam() {
  const timeline = [
    {
      year: "1929",
      text: "Nasceu em 13 de maio, em Pernambuco.",
    },
    {
      year: "1954",
      text: "Ordenado sacerdote pelo arcebispo Dom Antônio de Almeida Morais, na Capela do Seminário de Olinda.",
    },
    {
      year: "1961",
      text: "Assumiu a Paróquia Nossa Senhora do Rosário e Santa Luzia, no bairro da Torre, Recife.",
    },
    {
      year: "2005",
      text: "Recebeu do Papa Bento XVI o título honorífico de Monsenhor.",
    },
    {
      year: "2026",
      text: "Faleceu em 22 de março, aos 96 anos, deixando um legado eterno de fé e serviço.",
    },
  ];

  const legacyStats = [
    { value: "90.000+", label: "Batizados" },
    { value: "67", label: "Anos como pároco" },
    { value: "1", label: "Paróquia, toda a vida" },
    { value: "72", label: "Anos de sacerdócio" },
  ];

  return (
    <section id="in-memoriam" className="w-full py-16 lg:py-24 bg-gradient-to-b from-slate-900 to-[#0e1628] text-white border-b border-slate-800">
      <div className="max-w-6xl mx-auto px-6">
        {/* Cabeçalho In Memoriam */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="inline-block text-xs uppercase tracking-widest font-bold text-amber-300 bg-amber-950/60 border border-amber-500/30 px-3.5 py-1 rounded-full mb-3">
            In Memoriam
          </span>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-white tracking-tight mb-2 font-serif">
            Monsenhor Romeu Gusmão da Fonte
          </h2>
          <p className="text-sm lg:text-base text-slate-300 font-light">
            13 de maio de 1929 — 22 de março de 2026
          </p>
        </div>

        {/* Bloco Principal em 2 Colunas do Figma */}
        <div className="grid lg:grid-cols-12 gap-10 items-start mb-16">
          {/* Coluna da Esquerda: Retrato Manual e Citação */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            <div className="bg-slate-800/80 p-4 rounded-3xl border border-slate-700/80 shadow-2xl">
              <div className="relative aspect-[3/4] w-full rounded-2xl overflow-hidden bg-slate-900 border border-slate-700 shadow-md">
                <Image
                  src="/padre-romeu-portrait.jpg"
                  alt="Monsenhor Romeu Gusmão da Fonte"
                  fill
                  className="object-cover object-top"
                  priority
                />
              </div>
              <div className="mt-4 flex items-center justify-between text-xs px-2 text-slate-300">
                <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                  <Award className="w-4 h-4" />
                  67 anos como pároco da Torre
                </span>
                <span className="text-[11px] text-slate-400">Recife - PE</span>
              </div>
            </div>

            {/* Caixa de Citação */}
            <div className="bg-blue-950/60 border border-blue-800/60 rounded-2xl p-6 relative">
              <Quote className="w-8 h-8 text-blue-400/30 absolute top-4 right-4" />
              <p className="text-sm italic text-blue-100 leading-relaxed mb-3">
                &ldquo;Minha alegria é servir. Sou muito alegre por ser padre. O povo é que faz o padre feliz.&rdquo;
              </p>
              <span className="text-xs font-bold text-amber-300 block">
                — Padre Romeu da Fonte
              </span>
            </div>
          </div>

          {/* Coluna da Direita: Biografia e Falecimento */}
          <div className="lg:col-span-7 flex flex-col gap-6">
            <div className="bg-slate-800/40 rounded-3xl p-8 border border-slate-700/60 leading-relaxed text-slate-300 text-sm space-y-4">
              <p>
                O padre mais antigo em atividade na Arquidiocese de Olinda e Recife, <strong className="text-white font-semibold">Monsenhor Romeu da Fonte</strong> dedicou sua vida inteira ao serviço de Deus e ao próximo. Durante 67 anos à frente da Paróquia Nossa Senhora do Rosário e Santa Luzia, no bairro da Torre, ele batizou mais de <strong className="text-amber-300 font-semibold">90 mil pessoas</strong>, celebrou milhares de casamentos e se tornou um verdadeiro símbolo de fé, acolhimento e solidariedade para gerações de recifenses.
              </p>
              <p>
                Sua vocação para a caridade o levou a criar projetos de assistência médica, distribuição de alimentos e apoio a famílias em situação de vulnerabilidade — obras que hoje formam o <strong className="text-white font-semibold">Instituto das Obras Sociais Padre Romeu da Fonte</strong>, perpetuando seu legado de amor ao próximo.
              </p>
              <div className="pt-4 border-t border-slate-700/60 text-xs text-slate-400">
                <p>
                  Seu falecimento, em 22 de março de 2026, gerou profunda comoção em todo o Recife. Fiéis, autoridades e a comunidade prestaram suas homenagens a um homem que, como disse a Arquidiocese, marcou a vida de gerações com sua presença firme, seu cuidado com as pessoas e seu compromisso com a espiritualidade e a solidariedade. A despedida reuniu milhares de pessoas na Igreja da Torre, seguida de cortejo em carro aberto e cerimônia presidida pelo arcebispo Dom Paulo Jackson.
                </p>
              </div>
            </div>

            {/* 4 Métricas de Legado */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {legacyStats.map((stat, i) => (
                <div
                  key={i}
                  className="bg-slate-800/60 border border-slate-700/80 rounded-2xl p-4 text-center"
                >
                  <span className="block text-xl lg:text-2xl font-black text-amber-300 tracking-tight">
                    {stat.value}
                  </span>
                  <span className="text-[11px] text-slate-300 font-medium">
                    {stat.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Trajetória de Fé e Serviço (Linha do Tempo) */}
        <div className="mt-14 pt-12 border-t border-slate-800">
          <div className="text-center mb-10">
            <h3 className="text-xl lg:text-2xl font-bold text-white flex items-center justify-center gap-2">
              <Calendar className="w-5 h-5 text-amber-300" />
              Trajetória de Fé e Serviço
            </h3>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {timeline.map((item, index) => (
              <div
                key={index}
                className="bg-slate-800/50 border border-slate-700/60 rounded-2xl p-5 flex flex-col justify-between hover:border-amber-400/50 transition-all"
              >
                <div>
                  <span className="inline-block px-3 py-1 rounded-full bg-amber-400/10 text-amber-300 text-sm font-black mb-3">
                    {item.year}
                  </span>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
