"use client";

import React from "react";
import Logo from "../Logo";
import { Heart, User, Users } from "lucide-react";
import { AuthView } from "./DesktopAuthModal";

interface DesktopNavbarProps {
  onOpenAuth: (view: AuthView) => void;
}

export default function DesktopNavbar({ onOpenAuth }: DesktopNavbarProps) {
  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between gap-4">
        {/* Logo Institucional */}
        <div 
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="cursor-pointer transition-transform hover:opacity-95"
        >
          <Logo size="md" />
        </div>

        {/* Links de Navegação do Figma */}
        <nav className="hidden lg:flex items-center gap-8 text-sm font-semibold text-slate-700">
          <button
            onClick={() => scrollTo("sobre")}
            className="hover:text-[#1a2d5a] transition-colors cursor-pointer"
          >
            Sobre
          </button>
          <button
            onClick={() => scrollTo("projetos")}
            className="hover:text-[#1a2d5a] transition-colors cursor-pointer"
          >
            Projetos
          </button>
          <button
            onClick={() => scrollTo("ods")}
            className="hover:text-[#1a2d5a] transition-colors cursor-pointer"
          >
            ODS
          </button>
          <button
            onClick={() => scrollTo("in-memoriam")}
            className="hover:text-[#1a2d5a] transition-colors cursor-pointer"
          >
            In Memoriam
          </button>
          <button
            onClick={() => scrollTo("documentos")}
            className="hover:text-[#1a2d5a] transition-colors cursor-pointer"
          >
            Documentos
          </button>
          <button
            onClick={() => scrollTo("contato")}
            className="hover:text-[#1a2d5a] transition-colors cursor-pointer"
          >
            Contato
          </button>
        </nav>

        {/* Botões de Ação do Figma: Doe Agora | Beneficiário | Pastoral */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => scrollTo("doacao")}
            className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Heart className="w-3.5 h-3.5 fill-white" />
            <span>Doe Agora</span>
          </button>

          <button
            onClick={() => onOpenAuth("beneficiario")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-slate-300 hover:border-[#1a2d5a] hover:bg-slate-50 text-slate-700 hover:text-[#1a2d5a] text-xs font-semibold transition-all cursor-pointer"
          >
            <User className="w-3.5 h-3.5 text-blue-700" />
            <span>Beneficiário</span>
          </button>

          <button
            onClick={() => onOpenAuth("cadastro-pastoral")}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#1b2a56] hover:bg-[#162347] active:scale-95 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
          >
            <Users className="w-3.5 h-3.5 text-blue-200" />
            <span>Pastoral</span>
          </button>
        </div>
      </div>
    </header>
  );
}
