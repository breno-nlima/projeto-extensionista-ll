"use client";

import React from "react";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  showText?: boolean;
}

export default function Logo({ size = "md", className = "", showText = true }: LogoProps) {
  const iconSize = size === "sm" ? 36 : size === "lg" ? 64 : 48;

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Ilustração do Padre Romeu em traços azuis elegantes */}
      <div 
        className="relative flex items-center justify-center rounded-full bg-blue-50/70 border border-blue-200/60 p-1 flex-shrink-0"
        style={{ width: iconSize, height: iconSize }}
      >
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full text-[#1b2e5a]"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {/* Cabeça e Cabelo */}
          <path d="M 50 20 Q 38 20 38 34 Q 38 48 50 48 Q 62 48 62 34 Q 62 20 50 20 Z" fill="#e2e8f0" />
          <path d="M 37 32 Q 50 18 63 32" strokeWidth="3" />
          {/* Óculos e Rosto amigável */}
          <circle cx="45" cy="34" r="4.5" strokeWidth="2" fill="white" />
          <circle cx="55" cy="34" r="4.5" strokeWidth="2" fill="white" />
          <line x1="49.5" y1="34" x2="50.5" y2="34" strokeWidth="2" />
          <path d="M 47 41 Q 50 44 53 41" strokeWidth="2" /> {/* Sorriso */}
          
          {/* Colarinho Clerical (Padre) */}
          <path d="M 42 49 L 58 49 L 55 56 L 45 56 Z" fill="#1b2e5a" stroke="#1b2e5a" />
          <rect x="47.5" y="49" width="5" height="5" fill="white" stroke="none" />
          
          {/* Batina / Ombros com braços acolhendo */}
          <path d="M 32 60 Q 24 72 22 88 L 78 88 Q 76 72 68 60 Q 58 54 50 54 Q 42 54 32 60 Z" fill="#1e3a8a" fillOpacity="0.15" strokeWidth="2.5" />
          
          {/* Mãos / Pomba / Acolhimento */}
          <path d="M 38 72 Q 50 66 62 72" strokeWidth="2" strokeDasharray="1 1" />
          <path d="M 46 76 Q 50 72 54 76" strokeWidth="2" />
        </svg>
      </div>

      {showText && (
        <div className="flex flex-col leading-tight">
          <span className="text-[#1a2d5a] font-bold text-base sm:text-lg tracking-tight font-serif">
            Obras Sociais
          </span>
          <span className="text-[#1a2d5a] text-xs sm:text-sm font-medium tracking-normal italic">
            Pe. Romeu da Fonte
          </span>
        </div>
      )}
    </div>
  );
}
