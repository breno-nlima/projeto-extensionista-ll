"use client";

import React from "react";
import Logo from "./Logo";
import { ArrowLeft } from "lucide-react";

interface HeaderProps {
  showBack?: boolean;
  onBack?: () => void;
  title?: string;
  className?: string;
}

export default function Header({ showBack = false, onBack, title, className = "" }: HeaderProps) {
  return (
    <header className={`w-full pt-4 pb-3 px-4 flex items-center justify-between border-b border-slate-100 bg-white/95 backdrop-blur-sm sticky top-0 z-30 transition-all ${className}`}>
      <div className="w-9 flex items-center justify-start">
        {showBack && (
          <button
            onClick={onBack}
            type="button"
            className="p-1.5 -ml-1 text-[#1a2d5a] hover:bg-slate-100 active:scale-95 rounded-full transition-all cursor-pointer focus:outline-none"
            aria-label="Voltar"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.5]" />
          </button>
        )}
      </div>

      <div className="flex-1 flex justify-center">
        <Logo size="sm" />
      </div>

      <div className="w-9" />
    </header>
  );
}
