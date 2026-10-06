"use client";

import React from "react";
import Header from "../Header";
import { 
  Globe, 
  Folder, 
  Mail, 
  Info, 
  Phone, 
  DollarSign,
  LogOut 
} from "lucide-react";

interface HomeScreenProps {
  onNavigate: (screen: string) => void;
}

export default function HomeScreen({ onNavigate }: HomeScreenProps) {
  const menuItems = [
    {
      id: "noticias",
      label: "Notícias",
      icon: Globe,
    },
    {
      id: "projetos",
      label: "Projetos",
      icon: Folder,
    },
    {
      id: "documentos",
      label: "Documentos",
      icon: Mail,
    },
    {
      id: "sobre",
      label: "Sobre",
      icon: Info,
    },
    {
      id: "contato",
      label: "Contato",
      icon: Phone,
    },
    {
      id: "doacoes",
      label: "Doações",
      icon: DollarSign,
    },
  ];

  return (
    <div className="flex flex-col min-h-full bg-white">
      <Header />

      <div className="flex-1 px-8 py-8 flex flex-col justify-center items-center max-w-sm mx-auto w-full">
        <div className="grid grid-cols-2 gap-x-8 gap-y-7 w-full max-w-[280px]">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className="flex flex-col items-center gap-2 group cursor-pointer focus:outline-none"
              >
                {/* Ícone dentro de quadrado azul marinho idêntico ao Figma */}
                <div className="w-[88px] h-[88px] rounded-2xl bg-[#1b2a56] hover:bg-[#162347] active:scale-95 shadow-md flex items-center justify-center text-white transition-all group-hover:shadow-lg">
                  <IconComponent className="w-10 h-10 stroke-[2] transition-transform group-hover:scale-105" />
                </div>
                {/* Rótulo */}
                <span className="text-xs font-semibold text-slate-800 tracking-tight group-hover:text-[#1b2a56] transition-colors">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Rodapé sutil de logout / retorno */}
        <div className="mt-8 pt-4 w-full flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate("login")}
            className="flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-600 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sair da conta</span>
          </button>
        </div>
      </div>
    </div>
  );
}
