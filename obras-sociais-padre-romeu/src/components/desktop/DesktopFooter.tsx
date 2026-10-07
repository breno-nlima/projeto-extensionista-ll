"use client";

import React from "react";
import Logo from "../Logo";
import { Heart } from "lucide-react";

export default function DesktopFooter() {
  return (
    <footer className="w-full bg-slate-950 text-slate-400 py-12 border-t border-slate-800 text-xs">
      <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-3">
          <Logo size="sm" showText={false} />
          <div>
            <span className="font-bold text-white text-sm block">
              Obras Sociais Pe. Romeu da Fonte
            </span>
            <span className="text-[11px] text-slate-500">
              Transformando vidas e construindo esperança no Recife
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-slate-400">
          <span>Desenvolvido com</span>
          <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
          <span>para o Projeto Extensionista II</span>
        </div>

        <div className="text-slate-500 text-[11px]">
          © {new Date().getFullYear()} Obras Sociais Padre Romeu. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
}
