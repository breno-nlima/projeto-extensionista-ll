"use client";

import React from "react";
import Image from "next/image";
import DesktopPlaceholderImage from "./DesktopPlaceholderImage";
import { Sparkles } from "lucide-react";

interface ProjectItem {
  id: string;
  title: string;
  description: string;
  metrics: string;
  placeholderLabel: string;
  imageSrc?: string;
}

export default function DesktopProjects() {
  const projects: ProjectItem[] = [
    {
      id: "meu-renascer",
      title: "Meu Renascer",
      description:
        "Auxílio educacional, estímulo ao letramento, desenvolvimento artístico e tecnológico para 120 crianças da comunidade.",
      metrics: "30 assistidos • 15 voluntários",
      placeholderLabel: "Foto: Projeto Meu Renascer",
      imageSrc: "/projetos/meu-renascer.png",
    },
    {
      id: "ambulatorio",
      title: "Ambulatório Santa Luzia",
      description:
        "Ambulatório social com atendimentos médicos, odontológicos, psicológicos dentre outros, todos gratuitos.",
      metrics: "2.000+ atendimentos • 50 voluntários",
      placeholderLabel: "Foto: Ambulatório Santa Luzia",
      imageSrc: "/projetos/ambulatorio-santa-luzia.png",
    },
    {
      id: "seguranca-alimentar",
      title: "Segurança Alimentar",
      description:
        "Distribuição mensal de cestas básicas para 350 famílias em situação de vulnerabilidade alimentar.",
      metrics: "350 famílias • 20 voluntários",
      placeholderLabel: "Foto: Distribuição de Alimentos",
      imageSrc: "/projetos/seguranca-alimentar.png",
    },
    {
      id: "evangelizacao-2000",
      title: "Evangelização 2000",
      description:
        "Apoio direto a famílias em vulnerabilidade social com fornecimento de alimentação e orientações, além de apoio educacional e promoção à saúde.",
      metrics: "80 famílias • 20 voluntários",
      placeholderLabel: "Foto: Evangelização 2000",
      imageSrc: "/projetos/evangelizacao-2000.png",
    },
    {
      id: "sorriso-pao",
      title: "Pastoral do Sorriso e do Pão",
      description:
        "Preparação e distribuição de alimento e pão para 150 assistidos semanalmente.",
      metrics: "150 assistidos • 38 voluntários",
      placeholderLabel: "Foto: Alimento e Pão Solidário",
      imageSrc: "/projetos/pastoral-sorriso-pao.png",
    },
    {
      id: "comipa-casa-pao",
      title: "COMIPA Casa do Pão",
      description:
        "Distribuição semanal de 220 refeições completas às terças-feiras para os que mais precisam.",
      metrics: "220 marmitas por semana • 12 voluntários",
      placeholderLabel: "Foto: Marmitas da Casa do Pão",
      imageSrc: "/projetos/comipa-casa-pao.png",
    },
    {
      id: "pessoa-deficiencia",
      title: "Pastoral da Pessoa com Deficiência",
      description:
        "Acolhimento, inclusão e acompanhamento pastoral de pessoas com deficiência, promovendo acessibilidade e dignidade.",
      metrics: "30 assistidos • 15 voluntários",
      placeholderLabel: "Foto: Inclusão e Acessibilidade",
      imageSrc: "/projetos/pastoral-pessoa-deficiencia.png",
    },
    {
      id: "pessoa-idosa",
      title: "Pastoral da Pessoa Idosa",
      description:
        "Acompanhamento, acolhimento e valorização da pessoa idosa, promovendo encontros, visitas e atividades de integração social.",
      metrics: "40 assistidos • 10 voluntários",
      placeholderLabel: "Foto: Encontros da Pessoa Idosa",
      imageSrc: "/projetos/pastoral-pessoa-idosa.png",
    },
  ];

  return (
    <section id="projetos" className="w-full py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-6">
        {/* Cabeçalho da Seção */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-700 bg-blue-50 px-3.5 py-1 rounded-full mb-3 border border-blue-200/60">
            O que fazemos
          </span>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-[#1a2d5a] tracking-tight mb-4 font-serif">
            Nossos Projetos
          </h2>
          <p className="text-slate-600 text-sm md:text-base">
            Conheça as frentes pastorais e sociais mantidas pelas Obras Sociais Padre Romeu da Fonte.
          </p>
        </div>

        {/* Grade de Projetos - 4 colunas no Desktop */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg hover:border-blue-400 transition-all flex flex-col group"
            >
              {/* Imagem do Projeto */}
              <div className="p-3 bg-slate-50 border-b border-slate-100">
                {proj.imageSrc ? (
                  <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs">
                    <Image
                      src={proj.imageSrc}
                      alt={proj.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    />
                  </div>
                ) : (
                  <DesktopPlaceholderImage
                    label={proj.placeholderLabel}
                    sublabel="Foto manual"
                    aspect="aspect-[16/10]"
                  />
                )}
              </div>

              {/* Informações do Projeto */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-bold text-[#1a2d5a] tracking-tight mb-2 group-hover:text-blue-700 transition-colors">
                    {proj.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed line-clamp-4">
                    {proj.description}
                  </p>
                </div>

                {/* Métricas no rodapé do Card */}
                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>{proj.metrics}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
