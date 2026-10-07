"use client";

import React, { useState } from "react";
import DesktopNavbar from "./DesktopNavbar";
import DesktopHero from "./DesktopHero";
import DesktopProjects from "./DesktopProjects";
import DesktopODS from "./DesktopODS";
import DesktopGallery from "./DesktopGallery";
import DesktopMemoriam from "./DesktopMemoriam";
import DesktopDocuments from "./DesktopDocuments";
import DesktopDonation from "./DesktopDonation";
import DesktopContact from "./DesktopContact";
import DesktopFooter from "./DesktopFooter";
import DesktopAuthModal, { AuthView } from "./DesktopAuthModal";

export default function DesktopPortal() {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authView, setAuthView] = useState<AuthView>("beneficiario");

  const handleOpenAuth = (view: AuthView) => {
    setAuthView(view);
    setAuthModalOpen(true);
  };

  return (
    <div className="w-full min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      {/* 1. Header / Navbar de Navegação e Ações */}
      <DesktopNavbar onOpenAuth={handleOpenAuth} />

      {/* 2. Seção Quem Somos / Hero */}
      <DesktopHero />

      {/* 3. Seção Nossos Projetos (8 Projetos Oficiais) */}
      <DesktopProjects />

      {/* 4. Seção Objetivos de Desenvolvimento Sustentável (ODS da ONU) */}
      <DesktopODS />

      {/* 5. Seção Galeria de Fotos (Nossas Ações - Slots Manuais) */}
      <DesktopGallery />

      {/* 6. Seção In Memoriam Monsenhor Romeu Gusmão da Fonte */}
      <DesktopMemoriam />

      {/* 7. Seção Transparência: Documentos e Relatórios */}
      <DesktopDocuments />

      {/* 8. Banner de Doação / Doe Agora (PIX, SICOOB e Mercado Pago) */}
      <DesktopDonation />

      {/* 9. Seção Contato e Localização com Mapa */}
      <DesktopContact />

      {/* 10. Rodapé Institucional */}
      <DesktopFooter />

      {/* Modais de Fluxo de Beneficiário, Pastoral e Cadastro do Figma */}
      <DesktopAuthModal
        isOpen={authModalOpen}
        initialView={authView}
        onClose={() => setAuthModalOpen(false)}
      />
    </div>
  );
}
