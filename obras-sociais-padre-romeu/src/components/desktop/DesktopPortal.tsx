"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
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
import { authApi } from "@/lib/api/endpoints";
import type { ActorDto } from "@/lib/api/types";

export default function DesktopPortal() {
  const router = useRouter();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authView, setAuthView] = useState<AuthView>("login");
  const [actor, setActor] = useState<ActorDto | null>(null);

  useEffect(() => {
    let active = true;
    authApi
      .me()
      .then((me) => {
        if (active) setActor(me);
      })
      .catch(() => {
        if (active) setActor(null);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleOpenAuth = (view: AuthView) => {
    if (actor) {
      router.push("/painel");
      return;
    }
    setAuthView(view);
    setAuthModalOpen(true);
  };

  return (
    <div className="w-full min-h-screen bg-white text-slate-900 flex flex-col font-sans selection:bg-blue-100 selection:text-blue-900">
      <DesktopNavbar onOpenAuth={handleOpenAuth} isAuthenticated={actor !== null} />

      <DesktopHero />
      <DesktopProjects />
      <DesktopODS />
      <DesktopGallery />
      <DesktopMemoriam />
      <DesktopDocuments />
      <DesktopDonation />
      <DesktopContact />
      <DesktopFooter />

      <DesktopAuthModal
        isOpen={authModalOpen}
        initialView={authView}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={() => {
          authApi.me().then(setActor).catch(() => undefined);
        }}
      />
    </div>
  );
}
