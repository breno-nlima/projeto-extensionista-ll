"use client";

import React from "react";
import { Wifi, Battery } from "lucide-react";

interface MobileFrameProps {
  children: React.ReactNode;
}

export default function MobileFrame({ children }: MobileFrameProps) {
  return (
    <div className="relative mx-auto my-6 w-[375px] h-[780px] max-w-[94vw] max-h-[88vh] bg-black rounded-[48px] p-3 shadow-2xl ring-1 ring-slate-800/80 flex flex-col items-center">
      {/* Botões laterais do iPhone simulados */}
      <div className="absolute -left-[5px] top-28 w-[3px] h-9 bg-slate-700 rounded-l-md" />
      <div className="absolute -left-[5px] top-42 w-[3px] h-12 bg-slate-700 rounded-l-md" />
      <div className="absolute -left-[5px] top-58 w-[3px] h-12 bg-slate-700 rounded-l-md" />
      <div className="absolute -right-[5px] top-36 w-[3px] h-16 bg-slate-700 rounded-r-md" />

      {/* Tela interna */}
      <div className="relative w-full h-full bg-white rounded-[38px] overflow-hidden flex flex-col shadow-inner">
        {/* Barra de Status do Celular (Dynamic Island & Ícones do Figma) */}
        <div className="w-full pt-3 px-6 pb-1 bg-white flex items-center justify-between text-xs font-semibold text-slate-800 select-none z-40">
          <span>9:41</span>

          {/* Dynamic Island */}
          <div className="w-24 h-5 bg-black rounded-full flex items-center justify-end px-2">
            <div className="w-2.5 h-2.5 rounded-full bg-[#1b2a56]/80 mr-1" />
          </div>

          <div className="flex items-center gap-1.5 text-slate-700">
            <Wifi className="w-3.5 h-3.5 stroke-[2.5]" />
            <Battery className="w-4 h-4 stroke-[2.5]" />
          </div>
        </div>

        {/* Conteúdo Rolável da Tela */}
        <div className="flex-1 w-full overflow-y-auto overflow-x-hidden relative scrollbar-thin">
          {children}
        </div>

        {/* Barra Home Indicator do iPhone */}
        <div className="w-full pb-2 pt-1 bg-white flex justify-center items-center select-none z-30">
          <div className="w-32 h-1 bg-slate-300 rounded-full" />
        </div>
      </div>
    </div>
  );
}
