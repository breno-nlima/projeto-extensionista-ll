"use client";

import React from "react";
import Image from "next/image";

interface LogoProps {
  size?: "sm" | "md" | "lg";
  className?: string;
  showText?: boolean;
}

export default function Logo({ size = "md", className = "", showText = true }: LogoProps) {
  const iconPixelSize = size === "sm" ? 38 : size === "lg" ? 64 : 48;

  return (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      {/* Ilustração oficial do Padre Romeu da Fonte */}
      <div 
        className="relative flex items-center justify-center rounded-full overflow-hidden flex-shrink-0 bg-transparent"
        style={{ width: iconPixelSize, height: iconPixelSize }}
      >
        <Image
          src="/logo-padre-romeu.png"
          alt="Padre Romeu da Fonte"
          width={iconPixelSize * 2}
          height={iconPixelSize * 2}
          className="w-full h-full object-contain"
          priority
        />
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
