"use client";

import React, { useState } from "react";
import Logo from "../Logo";
import { Heart, User, Users, Menu, X, ArrowRight } from "lucide-react";
import { AuthView } from "./DesktopAuthModal";

interface DesktopNavbarProps {
  onOpenAuth: (view: AuthView) => void;
}

export default function DesktopNavbar({ onOpenAuth }: DesktopNavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navLinks = [
    { label: "Sobre", id: "sobre" },
    { label: "Projetos", id: "projetos" },
    { label: "ODS", id: "ods" },
    { label: "Galeria", id: "galeria" },
    { label: "In Memoriam", id: "in-memoriam" },
    { label: "Documentos", id: "documentos" },
    { label: "Contato", id: "contato" },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-4">
        {/* Logo Institucional */}
        <div 
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            setMobileMenuOpen(false);
          }}
          className="cursor-pointer transition-transform hover:opacity-95 shrink-0"
        >
          <Logo size="md" />
        </div>

        {/* Links de Navegação Desktop */}
        <nav className="hidden lg:flex items-center gap-7 text-sm font-semibold text-slate-700">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => scrollTo(link.id)}
              className="hover:text-[#1a2d5a] transition-colors cursor-pointer"
            >
              {link.label}
            </button>
          ))}
        </nav>

        {/* Botões de Ação Desktop */}
        <div className="hidden sm:flex items-center gap-2.5">
          <button
            onClick={() => scrollTo("doacao")}
            className="flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-rose-600 hover:bg-rose-700 active:scale-95 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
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

        {/* Controles Mobile (<= 640px e tablets < 1024px) */}
        <div className="flex lg:hidden items-center gap-2">
          <button
            onClick={() => scrollTo("doacao")}
            className="sm:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <Heart className="w-3 h-3 fill-white" />
            <span>Doar</span>
          </button>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 transition-colors cursor-pointer"
            aria-label="Abrir menu de navegação"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Menu Dropdown Mobile com Transição */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white/98 border-b border-slate-200 px-6 py-6 shadow-xl animate-fadeIn">
          <div className="flex flex-col gap-3 mb-6">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Navegação
            </span>
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => scrollTo(link.id)}
                className="flex items-center justify-between py-2 text-base font-semibold text-slate-800 hover:text-[#1a2d5a] transition-colors text-left"
              >
                <span>{link.label}</span>
                <ArrowRight className="w-4 h-4 text-slate-400" />
              </button>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 flex flex-col gap-2.5">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1">
              Acesso Rápido
            </span>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth("beneficiario");
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-300 text-slate-800 font-semibold text-sm hover:bg-slate-50 transition-all cursor-pointer"
            >
              <User className="w-4 h-4 text-blue-700" />
              <span>Área do Beneficiário</span>
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenAuth("cadastro-pastoral");
              }}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-[#1b2a56] text-white font-semibold text-sm hover:bg-[#162347] transition-all cursor-pointer shadow-xs"
            >
              <Users className="w-4 h-4 text-blue-200" />
              <span>Área da Pastoral</span>
            </button>

            <button
              onClick={() => scrollTo("doacao")}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-rose-600 text-white font-bold text-sm hover:bg-rose-700 transition-all cursor-pointer shadow-xs"
            >
              <Heart className="w-4 h-4 fill-white" />
              <span>Faça uma Doação</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
