"use client";

import React, { useState } from "react";
import Header from "../Header";
import { 
  MapPin, 
  Phone, 
  Mail, 
  ExternalLink, 
  Send, 
  CheckCircle,
  Share2
} from "lucide-react";

interface ContactScreenProps {
  onNavigate: (screen: string) => void;
}

export default function ContactScreen({ onNavigate }: ContactScreenProps) {
  const [formSent, setFormSent] = useState(false);
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    setFormSent(true);
    setTimeout(() => {
      setName("");
      setMessage("");
      setFormSent(false);
    }, 3000);
  };

  return (
    <div className="flex flex-col min-h-full bg-white">
      <Header showBack onBack={() => onNavigate("home")} />

      <div className="flex-1 px-5 pt-4 pb-10 max-w-sm mx-auto w-full">
        <h1 className="text-xl font-bold text-center text-[#1a2d5a] mb-4 tracking-tight">
          Contato
        </h1>

        {/* Mapa Estilizado idêntico ao Figma */}
        <div className="rounded-2xl overflow-hidden border border-slate-300 shadow-xs mb-4 relative bg-slate-100">
          <div className="h-44 w-full relative bg-[#e5e3df] overflow-hidden flex items-center justify-center">
            {/* SVG estilizado representando malha urbana de mapa com o pin vermelho */}
            <svg viewBox="0 0 400 240" className="w-full h-full object-cover">
              {/* Ruas e quadras */}
              <rect width="400" height="240" fill="#f4f3f0" />
              <path d="M 0 40 L 400 60" stroke="#ffffff" strokeWidth="14" />
              <path d="M 0 130 L 400 110" stroke="#ffffff" strokeWidth="18" />
              <path d="M 0 190 L 400 180" stroke="#ffffff" strokeWidth="12" />
              <path d="M 80 0 L 110 240" stroke="#ffffff" strokeWidth="14" />
              <path d="M 200 0 L 190 240" stroke="#ffd9a6" strokeWidth="20" /> {/* Avenida principal */}
              <path d="M 320 0 L 300 240" stroke="#ffffff" strokeWidth="16" />

              {/* Rio / Área Verde */}
              <path d="M 340 0 Q 360 120 380 240" stroke="#c8e4f8" strokeWidth="26" fill="none" />
              <rect x="20" y="70" width="50" height="40" fill="#d8edd3" rx="4" />
              <rect x="230" y="30" width="70" height="60" fill="#d8edd3" rx="4" />

              {/* Rótulos de Ruas */}
              <text x="120" y="105" fontSize="9" fill="#78716c" fontFamily="sans-serif">
                R. Conde de Irajá
              </text>
              <text x="215" y="80" fontSize="9" fill="#78716c" fontFamily="sans-serif">
                Torre - Recife
              </text>

              {/* Pino Vermelho de Localização */}
              <g transform="translate(190, 95)">
                <circle cx="0" cy="0" r="16" fill="#ef4444" fillOpacity="0.25" />
                <path
                  d="M 0 -18 C -7 -18 -12 -13 -12 -6 C -12 4 0 18 0 18 C 0 18 12 4 12 -6 C 12 -13 7 -18 0 -18 Z"
                  fill="#ef4444"
                />
                <circle cx="0" cy="-7" r="4.5" fill="#ffffff" />
              </g>
            </svg>

            {/* Botão flutuante para abrir no Google Maps real */}
            <a
              href="https://maps.google.com/?q=Rua+Conde+de+Irajá,+1049,+Torre,+Recife"
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-2.5 right-2.5 bg-white/95 hover:bg-white text-slate-800 text-[10px] font-semibold px-2.5 py-1.5 rounded-lg shadow-sm border border-slate-200 flex items-center gap-1 transition-all"
            >
              <span>Ver no Maps</span>
              <ExternalLink className="w-3 h-3 text-[#1a2d5a]" />
            </a>
          </div>
        </div>

        {/* Lista de Informações de Contato */}
        <div className="flex flex-col gap-2.5 mb-5 text-left">
          {/* Endereço */}
          <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <MapPin className="w-4 h-4 text-[#1a2d5a] flex-shrink-0 mt-0.5" />
            <div className="text-xs">
              <span className="font-bold text-slate-800 block">Endereço:</span>
              <span className="text-slate-600 leading-snug block">
                Rua Conde de Irajá, 1049 - Torre, Recife/PE<br />
                CEP: 50710-310
              </span>
            </div>
          </div>

          {/* Telefones */}
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <Phone className="w-4 h-4 text-[#1a2d5a] flex-shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-slate-800 block">Telefones:</span>
              <span className="text-slate-600 block">
                (81) 3227-0482 • (81) 98765-4321 (WhatsApp)
              </span>
            </div>
          </div>

          {/* Email */}
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <Mail className="w-4 h-4 text-[#1a2d5a] flex-shrink-0" />
            <div className="text-xs">
              <span className="font-bold text-slate-800 block">E-mail:</span>
              <span className="text-slate-600 block">
                contato@obrasromeudafonte.org.br
              </span>
            </div>
          </div>

          {/* Redes */}
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 text-[#1a2d5a] flex-shrink-0 fill-none stroke-current"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
              <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
              <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
            </svg>
            <div className="text-xs">
              <span className="font-bold text-slate-800 block">Instagram:</span>
              <span className="text-slate-600 block">
                @obrassociaispadreromeu
              </span>
            </div>
          </div>
        </div>

        {/* Formulário Rápido de Contato */}
        <div className="border-t border-slate-200 pt-4">
          <h3 className="text-xs font-bold text-slate-800 mb-2 text-left">
            Envie uma mensagem rápida:
          </h3>

          {formSent ? (
            <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs flex items-center gap-2 animate-fadeIn">
              <CheckCircle className="w-4 h-4 text-emerald-600" />
              <span>Mensagem enviada com sucesso!</span>
            </div>
          ) : (
            <form onSubmit={handleSendMessage} className="flex flex-col gap-2">
              <input
                type="text"
                placeholder="Seu nome"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#1a2d5a]"
              />
              <textarea
                placeholder="Como podemos te ajudar?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={2}
                className="w-full px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:border-[#1a2d5a] resize-none"
              />
              <button
                type="submit"
                className="w-full py-2 bg-[#1b2a56] hover:bg-[#162347] text-white rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Enviar Mensagem</span>
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
