"use client";

import React, { useState } from "react";
import Header from "../Header";
import { Calendar, MapPin, X } from "lucide-react";

interface NewsScreenProps {
  onNavigate: (screen: string) => void;
}

interface EventItem {
  id: number;
  tag: string;
  title: string;
  date: string;
  description: string;
  location?: string;
  details?: string;
}

export default function NewsScreen({ onNavigate }: NewsScreenProps) {
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  const events: EventItem[] = [
    {
      id: 1,
      tag: "Evento",
      title: "Evento Bazar Solidário O Bom Samaritano",
      date: "10 de maio de 2025, 08h às 17h",
      location: "Salão Paroquial da Igreja da Torre - Rua Conde de Irajá, 1049, Torre, Recife/PE",
      description: "Bazar solidário com roupas, calçados, artesanato e utilidades domésticas a preços simbólicos. Toda a renda será revertida para compra de cestas básicas.",
      details: "Entrada gratuita. Aceitamos doações no local. Mais informações na secretaria paroquial ou pelo WhatsApp (81) 98765-4321.",
    },
    {
      id: 2,
      tag: "Evento",
      title: "Natal Solidário 2025",
      date: "10 de dezembro de 2025, 10h às 15h",
      location: "Quadra Comunitária da Paróquia da Torre",
      description: "Distribuição de brinquedos, presentes e ceia de Natal especial para mais de 300 famílias cadastradas em situação de vulnerabilidade.",
      details: "Campanha de arrecadação de brinquedos novos e alimentos não perecíveis já iniciada. Seja um padrinho natalino!",
    },
    {
      id: 3,
      tag: "Evento",
      title: "Ação Solidária de Saúde e Cidadania",
      date: "15 de fevereiro de 2025, às 14:00h",
      location: "Ambulatório Santa Luzia & Sede Social",
      description: "Mutirão de atendimentos médicos, verificação de pressão, glicemia, corte de cabelo gratuito e assistência social.",
      details: "Atendimento por ordem de chegada com triagem prévia. Equipe médica voluntária especializada.",
    },
  ];

  return (
    <div className="flex flex-col min-h-full bg-white relative">
      <Header showBack onBack={() => onNavigate("home")} />

      <div className="flex-1 px-5 pt-4 pb-10 max-w-sm mx-auto w-full">
        <h1 className="text-xl font-bold text-center text-[#1a2d5a] mb-5 tracking-tight">
          Eventos e notícias
        </h1>

        <div className="flex flex-col gap-4">
          {events.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-2xl border border-slate-200/90 bg-white shadow-xs hover:border-[#1a2d5a]/40 hover:shadow-sm transition-all"
            >
              {/* Tag / Badge */}
              <div className="mb-2">
                <span className="inline-block px-2.5 py-0.5 text-[10px] font-semibold text-amber-900 bg-amber-100/90 border border-amber-200 rounded-full">
                  {item.tag}
                </span>
              </div>

              {/* Título */}
              <h2 className="text-sm font-bold text-slate-800 leading-snug mb-1.5">
                {item.title}
              </h2>

              {/* Data */}
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 mb-2">
                <Calendar className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                <span>• {item.date}</span>
              </div>

              {/* Descrição resumida */}
              <p className="text-xs text-slate-600 leading-relaxed line-clamp-3 mb-2.5">
                {item.description}
              </p>

              {/* Link Saiba Mais */}
              <button
                type="button"
                onClick={() => setSelectedEvent(item)}
                className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline transition-colors cursor-pointer inline-block"
              >
                Saiba mais
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Modal de Detalhes do Evento */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-slate-100 animate-fadeIn">
            <div className="flex justify-between items-start mb-3">
              <span className="px-2.5 py-0.5 text-[10px] font-semibold text-amber-900 bg-amber-100 rounded-full">
                {selectedEvent.tag}
              </span>
              <button
                type="button"
                onClick={() => setSelectedEvent(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-base font-bold text-slate-900 mb-2">
              {selectedEvent.title}
            </h3>

            <div className="flex items-start gap-2 text-xs text-slate-600 mb-2">
              <Calendar className="w-4 h-4 text-[#1a2d5a] flex-shrink-0 mt-0.5" />
              <span>{selectedEvent.date}</span>
            </div>

            {selectedEvent.location && (
              <div className="flex items-start gap-2 text-xs text-slate-600 mb-3">
                <MapPin className="w-4 h-4 text-[#1a2d5a] flex-shrink-0 mt-0.5" />
                <span>{selectedEvent.location}</span>
              </div>
            )}

            <p className="text-xs text-slate-700 leading-relaxed mb-3">
              {selectedEvent.description}
            </p>

            {selectedEvent.details && (
              <p className="text-xs text-slate-500 leading-relaxed border-t border-slate-100 pt-3">
                {selectedEvent.details}
              </p>
            )}

            <button
              type="button"
              onClick={() => setSelectedEvent(null)}
              className="mt-5 w-full py-2.5 bg-[#1b2a56] text-white rounded-xl text-xs font-semibold cursor-pointer"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
