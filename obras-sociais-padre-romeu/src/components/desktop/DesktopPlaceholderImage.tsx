"use client";

import React from "react";
import { Image as ImageIcon } from "lucide-react";

interface DesktopPlaceholderImageProps {
  label: string;
  sublabel?: string;
  aspect?: string; // ex: "aspect-[16/10]" ou "aspect-square"
  className?: string;
  iconSize?: number;
}

export default function DesktopPlaceholderImage({
  label,
  sublabel = "Espaço para foto manual",
  aspect = "aspect-[16/10]",
  className = "",
  iconSize = 28,
}: DesktopPlaceholderImageProps) {
  return (
    <div
      className={`w-full ${aspect} bg-gradient-to-br from-slate-100 to-slate-200 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-4 text-center transition-all group hover:border-blue-400 hover:from-blue-50/40 hover:to-slate-100 ${className}`}
    >
      <div className="w-12 h-12 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-slate-400 group-hover:text-blue-600 group-hover:scale-105 transition-all mb-2">
        <ImageIcon size={iconSize} strokeWidth={1.75} />
      </div>
      <span className="text-xs font-semibold text-slate-700 tracking-tight leading-snug">
        {label}
      </span>
      {sublabel && (
        <span className="text-[10px] text-slate-400 mt-0.5">
          {sublabel}
        </span>
      )}
    </div>
  );
}
