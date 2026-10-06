"use client";

import React, { useState } from "react";
import Header from "../Header";
import { Users, Heart, Stethoscope, Sparkles, X, CheckCircle } from "lucide-react";

interface ProjectsScreenProps {
  onNavigate: (screen: string) => void;
}

interface ProjectItem {
  id: number;
  tag: string;
  title: string;
  description: string;
  stats: string;
  imageTheme: "education" | "health";
  details: string;
}

export default function ProjectsScreen({ onNavigate }: ProjectsScreenProps) {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [volunteerSuccess, setVolunteerSuccess] = useState(false);

  const projects: ProjectItem[] = [
    {
      id: 1,
      tag: "Infância & Juventude",
      title: "Meu Renascer",
      description: "Acolhimento social, reforço escolar, oficinas de música e apoio psicológico para 120 crianças e adolescentes da comunidade.",
      stats: "120 crianças atendidas diariamente",
      imageTheme: "education",
      details: "O projeto Meu Renascer desenvolve atividades no contraturno escolar, oferecendo alimentação balanceada, acompanhamento pedagógico, aulas de violão, flauta e oficinas socioemocionais. Mantido exclusivamente por voluntários dedicados.",
    },
    {
      id: 2,
      tag: "Saúde & Assistência",
      title: "Ambulatório Santa Luzia",
      description: "Atendimento médico ambulatorial em diversas especialidades através de equipe voluntária qualificada para famílias em vulnerabilidade.",
      stats: "Mais de 400 consultas mensais • 10 especialidades",
      imageTheme: "health",
      details: "Disponibilizamos consultas gratuitas em clínica geral, pediatria, cardiologia, ginecologia, odontologia e psicologia. Os medicamentos básicos são distribuídos gratuitamente conforme disponibilidade da farmácia comunitária.",
    },
  ];

  const handleVolunteer = () => {
    setVolunteerSuccess(true);
    setTimeout(() => {
      setVolunteerSuccess(false);
      setSelectedProject(null);
    }, 2000);
  };

  return (
    <div className="flex flex-col min-h-full bg-white relative">
      <Header showBack onBack={() => onNavigate("home")} />

      <div className="flex-1 px-5 pt-4 pb-10 max-w-sm mx-auto w-full">
        <h1 className="text-xl font-bold text-center text-[#1a2d5a] mb-5 tracking-tight">
          Projetos
        </h1>

        <div className="flex flex-col gap-5">
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="rounded-2xl border border-slate-200 overflow-hidden bg-white shadow-xs hover:border-[#1a2d5a]/40 hover:shadow-sm transition-all"
            >
              {/* Banner ilustrado de representação visual do projeto */}
              <div
                className={`h-32 w-full flex items-center justify-center relative ${
                  proj.imageTheme === "education"
                    ? "bg-gradient-to-br from-blue-700 via-indigo-700 to-[#1b2a56]"
                    : "bg-gradient-to-br from-emerald-600 via-teal-700 to-[#1b2a56]"
                } text-white`}
              >
                <div className="flex flex-col items-center gap-1.5 z-10 px-4 text-center">
                  {proj.imageTheme === "education" ? (
                    <Users className="w-10 h-10 text-blue-200" />
                  ) : (
                    <Stethoscope className="w-10 h-10 text-emerald-200" />
                  )}
                  <span className="text-xs font-semibold tracking-wide uppercase text-white/90">
                    {proj.title}
                  </span>
                </div>
                <div className="absolute top-2.5 left-2.5">
                  <span className="text-[10px] font-semibold bg-white/20 backdrop-blur-md px-2 py-0.5 rounded-full text-white">
                    {proj.tag}
                  </span>
                </div>
              </div>

              {/* Conteúdo textual */}
              <div className="p-4 flex flex-col gap-2">
                <h2 className="text-base font-bold text-slate-800">
                  {proj.title}
                </h2>

                <p className="text-xs text-slate-600 leading-relaxed">
                  {proj.description}
                </p>

                <div className="pt-2 flex items-center justify-between border-t border-slate-100 mt-1">
                  <span className="text-[11px] font-medium text-slate-500">
                    {proj.stats}
                  </span>
                  <button
                    type="button"
                    onClick={() => setSelectedProject(proj)}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline cursor-pointer"
                  >
                    Conhecer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal de Detalhes do Projeto */}
      {selectedProject && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-slate-100 animate-fadeIn">
            <div className="flex justify-between items-start mb-2">
              <span className="px-2.5 py-0.5 text-[10px] font-semibold text-[#1a2d5a] bg-blue-50 rounded-full">
                {selectedProject.tag}
              </span>
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-lg font-bold text-slate-900 mb-2">
              {selectedProject.title}
            </h3>

            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              {selectedProject.details}
            </p>

            <div className="p-3 bg-slate-50 rounded-xl mb-4 text-xs text-slate-700 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500 flex-shrink-0" />
              <span>{selectedProject.stats}</span>
            </div>

            {volunteerSuccess ? (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Interesse registrado! Entraremos em contato.</span>
              </div>
            ) : (
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleVolunteer}
                  className="flex-1 py-2.5 bg-[#1b2a56] hover:bg-[#162347] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Heart className="w-3.5 h-3.5 fill-current" />
                  <span>Quero Ser Voluntário</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedProject(null)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl text-xs font-medium cursor-pointer"
                >
                  Fechar
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
