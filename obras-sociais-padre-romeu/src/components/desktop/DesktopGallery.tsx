"use client";

import React from "react";
import Image from "next/image";
import DesktopPlaceholderImage from "./DesktopPlaceholderImage";

interface PhotoSlot {
  title: string;
  tag: string;
  aspect: string;
  imageSrc?: string;
}

export default function DesktopGallery() {
  const photoSlots: PhotoSlot[] = [
    {
      title: "Atividades Educativas",
      tag: "Meu Renascer",
      aspect: "aspect-[4/3]",
      imageSrc: "/projetos/meu-renascer.png",
    },
    {
      title: "Atendimento Médico e Odontológico",
      tag: "Ambulatório",
      aspect: "aspect-[4/3]",
      imageSrc: "/projetos/ambulatorio-santa-luzia.png",
    },
    {
      title: "Entrega de Cestas Básicas",
      tag: "Segurança Alimentar",
      aspect: "aspect-[4/3]",
      imageSrc: "/projetos/seguranca-alimentar.png",
    },
    {
      title: "Oficina de Costura e Alfabetização",
      tag: "Evangelização 2000",
      aspect: "aspect-[4/3]",
      imageSrc: "/projetos/evangelizacao-2000.png",
    },
    {
      title: "Preparação do Alimento e Pão",
      tag: "Pastoral do Sorriso",
      aspect: "aspect-[4/3]",
      imageSrc: "/projetos/pastoral-sorriso-pao.png",
    },
    {
      title: "Refeições Comunitárias",
      tag: "COMIPA Casa do Pão",
      aspect: "aspect-[4/3]",
      imageSrc: "/projetos/comipa-casa-pao.png",
    },
    {
      title: "Inclusão e Acessibilidade",
      tag: "Pessoa com Deficiência",
      aspect: "aspect-[4/3]",
      imageSrc: "/projetos/pastoral-pessoa-deficiencia.png",
    },
    {
      title: "Acolhimento da Terceira Idade",
      tag: "Pessoa Idosa",
      aspect: "aspect-[4/3]",
      imageSrc: "/projetos/pastoral-pessoa-idosa.png",
    },
  ];

  return (
    <section id="galeria" className="w-full py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-700 bg-blue-50 px-3.5 py-1 rounded-full mb-3 border border-blue-200/60">
            Nossas Ações
          </span>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-[#1a2d5a] tracking-tight mb-4 font-serif">
            Galeria de Fotos
          </h2>
          <p className="text-slate-600 text-sm md:text-base">
            Registros visuais do impacto diário das obras sociais na vida dos assistidos.
          </p>
        </div>

        {/* Grade de Fotos do Figma */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {photoSlots.map((slot, index) => (
            <div
              key={index}
              className="bg-slate-50 p-3 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition-all flex flex-col group"
            >
              {slot.imageSrc ? (
                <div className={`relative ${slot.aspect} w-full rounded-xl overflow-hidden bg-slate-100 border border-slate-200/80 shadow-xs`}>
                  <Image
                    src={slot.imageSrc}
                    alt={slot.title}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-300"
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  />
                </div>
              ) : (
                <DesktopPlaceholderImage
                  label={slot.title}
                  sublabel="Substitua por foto manual"
                  aspect={slot.aspect}
                />
              )}
              <div className="mt-3 px-1 flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-800">{slot.title}</span>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded-full">
                  {slot.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
