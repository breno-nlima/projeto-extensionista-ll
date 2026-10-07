"use client";

import React, { useState } from "react";
import { 
  Smartphone, 
  Monitor,
  Maximize2, 
  Grid3X3, 
  ChevronRight, 
  GraduationCap, 
  Layers 
} from "lucide-react";

interface PresentationBarProps {
  currentScreen: string;
  onSelectScreen: (screenId: string) => void;
  viewMode: "mobile" | "fullscreen" | "grid";
  onChangeViewMode: (mode: "mobile" | "fullscreen" | "grid") => void;
}

export const SCREENS_CATALOG = [
  { id: "login", label: "1. Login", category: "Autenticação" },
  { id: "recuperacao", label: "2. Recuperação", category: "Autenticação" },
  { id: "verificacao", label: "3. Verificação (OTP)", category: "Autenticação" },
  { id: "cadastro", label: "4. Cadastro", category: "Autenticação" },
  { id: "selecao", label: "5. Seleção Perfil", category: "Autenticação" },
  { id: "home", label: "6. Tela Inicial", category: "Principal" },
  { id: "noticias", label: "7. Notícias", category: "Conteúdo" },
  { id: "projetos", label: "8. Projetos", category: "Conteúdo" },
  { id: "documentos", label: "9. Documentos", category: "Transparência" },
  { id: "sobre", label: "10. Sobre", category: "Institucional" },
  { id: "contato", label: "11. Contato", category: "Institucional" },
  { id: "doacoes", label: "12. Doações", category: "Apoio" },
];

export default function PresentationBar({
  currentScreen,
  onSelectScreen,
  viewMode,
  onChangeViewMode,
}: PresentationBarProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const currentLabel =
    SCREENS_CATALOG.find((s) => s.id === currentScreen)?.label || currentScreen;

  return (
    <div className="w-full bg-[#0f172a] text-white border-b border-slate-800 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs z-40 select-none shadow-md">
      {/* Informações do Projeto de Faculdade */}
      <div className="flex items-center gap-2.5">
        <div className="flex items-center gap-1.5 bg-blue-500/20 text-blue-300 px-2.5 py-1 rounded-full font-semibold border border-blue-500/30">
          <GraduationCap className="w-4 h-4 text-blue-400" />
          <span>Projeto Extensionista II</span>
        </div>
        <span className="text-slate-400 hidden sm:inline">•</span>
        <div className="hidden sm:flex items-center gap-1.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/logo-padre-romeu.png"
            alt="Padre Romeu"
            className="w-5 h-5 rounded-full object-contain bg-white/10"
          />
          <span className="text-slate-300 font-medium">
            Obras Sociais Pe. Romeu da Fonte
          </span>
        </div>
      </div>

      {/* Navegador Rápido de Telas (Figma Dropdown & Pílulas) */}
      <div className="flex items-center gap-2">
        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen(!dropdownOpen)}
            className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-white px-3 py-1.5 rounded-lg border border-slate-700 font-medium cursor-pointer transition-colors"
          >
            <Layers className="w-3.5 h-3.5 text-blue-400" />
            <span>Tela: <strong className="text-amber-300">{currentLabel}</strong></span>
            <ChevronRight
              className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                dropdownOpen ? "rotate-90" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <>
              <div
                className="fixed inset-0 z-40"
                onClick={() => setDropdownOpen(false)}
              />
              <div className="absolute left-0 sm:right-0 sm:left-auto top-full mt-1.5 w-60 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl p-2 z-50 max-h-80 overflow-y-auto">
                <div className="text-[10px] uppercase font-bold text-slate-400 px-2 py-1 tracking-wider">
                  Telas do Figma (12 Telas)
                </div>
                {SCREENS_CATALOG.map((scr) => (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => {
                      onSelectScreen(scr.id);
                      setDropdownOpen(false);
                      if (viewMode === "grid") onChangeViewMode("mobile");
                    }}
                    className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      currentScreen === scr.id
                        ? "bg-[#1b2a56] text-white font-semibold"
                        : "text-slate-300 hover:bg-slate-800"
                    }`}
                  >
                    <span>{scr.label}</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      {scr.category}
                    </span>
                  </button>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Modos de Visualização */}
        <div className="flex items-center bg-slate-800/90 rounded-lg p-0.5 border border-slate-700">
          <button
            type="button"
            onClick={() => onChangeViewMode("fullscreen")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer text-xs ${
              viewMode === "fullscreen"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
            title="Portal Web Desktop Oficial (Figma)"
          >
            <Monitor className="w-3.5 h-3.5" />
            <span>Portal Desktop</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeViewMode("mobile")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer text-xs ${
              viewMode === "mobile"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
            title="Simulador de Celular (Protótipo Mobile)"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Simulador Mobile</span>
            <span className="sm:hidden">Mobile</span>
          </button>

          <button
            type="button"
            onClick={() => onChangeViewMode("grid")}
            className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-semibold transition-all cursor-pointer text-xs ${
              viewMode === "grid"
                ? "bg-blue-600 text-white shadow-xs"
                : "text-slate-400 hover:text-white"
            }`}
            title="Ver Todas as 12 Telas do Figma Lado a Lado"
          >
            <Grid3X3 className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Grade (12 Telas)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
