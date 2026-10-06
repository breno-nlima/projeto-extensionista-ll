"use client";

import React from "react";
import LoginScreen from "./screens/LoginScreen";
import RecoveryScreen from "./screens/RecoveryScreen";
import VerifyCodeScreen from "./screens/VerifyCodeScreen";
import RegisterScreen from "./screens/RegisterScreen";
import UserTypeScreen from "./screens/UserTypeScreen";
import HomeScreen from "./screens/HomeScreen";
import NewsScreen from "./screens/NewsScreen";
import ProjectsScreen from "./screens/ProjectsScreen";
import DocumentsScreen from "./screens/DocumentsScreen";
import AboutScreen from "./screens/AboutScreen";
import ContactScreen from "./screens/ContactScreen";
import DonationScreen from "./screens/DonationScreen";
import { Wifi, Battery } from "lucide-react";

interface AllScreensGridProps {
  onSelectScreen: (screenId: string) => void;
}

export default function AllScreensGrid({ onSelectScreen }: AllScreensGridProps) {
  const screens = [
    { id: "login", title: "Tela de Login", component: LoginScreen },
    { id: "recuperacao", title: "Tela de Recuperação", component: RecoveryScreen },
    { id: "verificacao", title: "Tela de Verificação", component: VerifyCodeScreen },
    { id: "cadastro", title: "Tela de Cadastro", component: RegisterScreen },
    { id: "selecao", title: "Tela de Seleção", component: UserTypeScreen },
    { id: "home", title: "Tela Inicial", component: HomeScreen },
    { id: "noticias", title: "Tela de Notícias", component: NewsScreen },
    { id: "projetos", title: "Tela de Projetos", component: ProjectsScreen },
    { id: "documentos", title: "Tela de Documentos", component: DocumentsScreen },
    { id: "sobre", title: "Tela de Sobre", component: AboutScreen },
    { id: "contato", title: "Tela de Contato", component: ContactScreen },
    { id: "doacoes", title: "Tela de Doações", component: DonationScreen },
  ];

  return (
    <div className="w-full min-h-screen bg-slate-900 p-6 md:p-10">
      <div className="max-w-7xl mx-auto mb-8 text-center">
        <h2 className="text-2xl font-bold text-white mb-2">
          Visão Geral — Todas as 12 Telas do Figma
        </h2>
        <p className="text-slate-400 text-xs sm:text-sm">
          Clique em qualquer tela abaixo para abrir o simulador interativo em tamanho real.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 justify-items-center max-w-7xl mx-auto">
        {screens.map((item) => {
          const ScreenComponent = item.component;
          return (
            <div
              key={item.id}
              className="flex flex-col items-center gap-2 group cursor-pointer"
              onClick={() => onSelectScreen(item.id)}
            >
              {/* Título da tela idêntico às labels do Figma */}
              <span className="text-xs font-semibold text-slate-300 group-hover:text-blue-400 transition-colors">
                {item.title}
              </span>

              {/* Miniatura do iPhone */}
              <div className="w-[280px] h-[560px] bg-black rounded-[36px] p-2 shadow-xl ring-1 ring-slate-700/80 group-hover:ring-blue-500 group-hover:shadow-blue-500/10 transition-all flex flex-col relative overflow-hidden">
                <div className="w-full h-full bg-white rounded-[28px] overflow-hidden flex flex-col pointer-events-none scale-[0.82] origin-top">
                  {/* Status Bar */}
                  <div className="w-full pt-2 px-4 pb-1 bg-white flex items-center justify-between text-[10px] font-semibold text-slate-700 select-none">
                    <span>9:41</span>
                    <div className="w-16 h-3.5 bg-black rounded-full" />
                    <div className="flex items-center gap-1">
                      <Wifi className="w-3 h-3" />
                      <Battery className="w-3.5 h-3.5" />
                    </div>
                  </div>

                  <div className="flex-1 w-full overflow-hidden">
                    <ScreenComponent onNavigate={() => {}} />
                  </div>
                </div>

                {/* Overlay no hover para convite de clique */}
                <div className="absolute inset-0 bg-blue-950/0 group-hover:bg-blue-950/20 rounded-[36px] transition-all flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 bg-blue-600 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg transition-all scale-95 group-hover:scale-100">
                    Interagir nesta tela →
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
