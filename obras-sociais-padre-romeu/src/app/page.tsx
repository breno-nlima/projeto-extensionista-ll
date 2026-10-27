"use client";

import React from "react";
import DesktopPortal from "../components/desktop/DesktopPortal";
import ChatAssistant from "../components/ChatAssistant";

export default function AppMain() {
  return (
    <div className="min-h-screen bg-white flex flex-col font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Portal Institucional Responsivo (Desktop, Tablet e Mobile) */}
      <main className="flex-1 w-full">
        <DesktopPortal />
      </main>

      {/* Assistente Virtual de Atendimento IA */}
      <ChatAssistant />
    </div>
  );
}
