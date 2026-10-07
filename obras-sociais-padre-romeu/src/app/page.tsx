"use client";

import React, { useState } from "react";
import PresentationBar from "../components/PresentationBar";
import MobileFrame from "../components/MobileFrame";
import AllScreensGrid from "../components/AllScreensGrid";

import LoginScreen from "../components/screens/LoginScreen";
import RecoveryScreen from "../components/screens/RecoveryScreen";
import VerifyCodeScreen from "../components/screens/VerifyCodeScreen";
import RegisterScreen from "../components/screens/RegisterScreen";
import UserTypeScreen from "../components/screens/UserTypeScreen";
import HomeScreen from "../components/screens/HomeScreen";
import NewsScreen from "../components/screens/NewsScreen";
import ProjectsScreen from "../components/screens/ProjectsScreen";
import DocumentsScreen from "../components/screens/DocumentsScreen";
import AboutScreen from "../components/screens/AboutScreen";
import ContactScreen from "../components/screens/ContactScreen";
import DonationScreen from "../components/screens/DonationScreen";
import ChatAssistant from "../components/ChatAssistant";
import DesktopPortal from "../components/desktop/DesktopPortal";

export default function AppMain() {
  const [currentScreen, setCurrentScreen] = useState<string>("login");
  const [viewMode, setViewMode] = useState<"mobile" | "fullscreen" | "grid">("fullscreen");
  const [recoveryEmail, setRecoveryEmail] = useState<string>("Romeu_fonte@gmail.com");
  const [history, setHistory] = useState<string[]>(["login"]);

  const handleNavigate = (nextScreen: string) => {
    setHistory((prev) => [...prev, nextScreen]);
    setCurrentScreen(nextScreen);
  };

  const renderActiveScreen = () => {
    switch (currentScreen) {
      case "login":
        return <LoginScreen onNavigate={handleNavigate} />;
      case "recuperacao":
        return (
          <RecoveryScreen
            onNavigate={handleNavigate}
            onSetRecoveryEmail={(email) => setRecoveryEmail(email)}
          />
        );
      case "verificacao":
        return (
          <VerifyCodeScreen
            onNavigate={handleNavigate}
            targetEmail={recoveryEmail}
          />
        );
      case "cadastro":
        return <RegisterScreen onNavigate={handleNavigate} />;
      case "selecao":
        return <UserTypeScreen onNavigate={handleNavigate} />;
      case "home":
        return <HomeScreen onNavigate={handleNavigate} />;
      case "noticias":
        return <NewsScreen onNavigate={handleNavigate} />;
      case "projetos":
        return <ProjectsScreen onNavigate={handleNavigate} />;
      case "documentos":
        return <DocumentsScreen onNavigate={handleNavigate} />;
      case "sobre":
        return <AboutScreen onNavigate={handleNavigate} />;
      case "contato":
        return <ContactScreen onNavigate={handleNavigate} />;
      case "doacoes":
        return <DonationScreen onNavigate={handleNavigate} />;
      default:
        return <HomeScreen onNavigate={handleNavigate} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col font-sans text-slate-900 selection:bg-blue-200">
      {/* Barra de Controle de Apresentação (MVP Extensionista II) */}
      <PresentationBar
        currentScreen={currentScreen}
        onSelectScreen={(screenId) => {
          setCurrentScreen(screenId);
          if (viewMode === "grid") setViewMode("mobile");
        }}
        viewMode={viewMode}
        onChangeViewMode={setViewMode}
      />

      {/* Área Central de Visualização */}
      <main className="flex-1 flex flex-col items-center justify-start relative w-full">
        {viewMode === "grid" ? (
          <AllScreensGrid
            onSelectScreen={(scrId) => {
              setCurrentScreen(scrId);
              setViewMode("mobile");
            }}
          />
        ) : viewMode === "mobile" ? (
          <div className="w-full flex justify-center items-center py-6 px-2">
            <MobileFrame>{renderActiveScreen()}</MobileFrame>
          </div>
        ) : (
          /* Portal Desktop Oficial do Figma */
          <DesktopPortal />
        )}
      </main>

      {/* Assistente Virtual IA integrado com backend /api/chat */}
      <ChatAssistant />
    </div>
  );
}
