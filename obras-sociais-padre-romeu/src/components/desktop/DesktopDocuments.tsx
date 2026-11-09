"use client";

import React, { useState } from "react";
import { FileText, Download, CheckCircle, ExternalLink } from "lucide-react";

interface DocItem {
  id: string;
  tag: string;
  title: string;
  description: string;
  tagColor: string;
  fileUrl: string;
  fileName: string;
}

export default function DesktopDocuments() {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadedId, setDownloadedId] = useState<string | null>(null);

  const docs: DocItem[] = [
    {
      id: "relatorio-2025",
      tag: "RELATÓRIO",
      title: "Relatório Anual 2025",
      description: "Resultados e impactos das atividades realizadas em 2025.",
      tagColor: "bg-blue-100 text-blue-800",
      fileUrl: "/documentos/relatorio-anual-2025.pdf",
      fileName: "Relatorio-Anual-2025-Obras-Sociais-Pe-Romeu.pdf",
    },
    {
      id: "relatorio-esg",
      tag: "ESG",
      title: "Relatório ESG 2025",
      description: "Indicadores ambientais, sociais e de governança.",
      tagColor: "bg-emerald-100 text-emerald-800",
      fileUrl: "/documentos/relatorio-esg-2025.pdf",
      fileName: "Relatorio-ESG-2025-Obras-Sociais-Pe-Romeu.pdf",
    },
    {
      id: "plano-2026",
      tag: "PLANEJAMENTO",
      title: "Plano Anual 2026",
      description: "Planejamento estratégico e metas para o ano de 2026.",
      tagColor: "bg-amber-100 text-amber-800",
      fileUrl: "/documentos/plano-anual-2026.pdf",
      fileName: "Plano-Anual-2026-Obras-Sociais-Pe-Romeu.pdf",
    },
    {
      id: "portfolio-institucional",
      tag: "INSTITUCIONAL",
      title: "Portfólio Institucional",
      description: "Conheça todos os projetos e ações da instituição.",
      tagColor: "bg-purple-100 text-purple-800",
      fileUrl: "/documentos/portfolio-institucional.pdf",
      fileName: "Portfolio-Institucional-Obras-Sociais-Pe-Romeu.pdf",
    },
    {
      id: "regulamento-compras",
      tag: "REGULAMENTO",
      title: "Regulamento de Compras e Contratações",
      description: "Regulamento de Compras e Contratações da entidade.",
      tagColor: "bg-slate-100 text-slate-800",
      fileUrl: "/documentos/regulamento-compras-e-contratacoes.pdf",
      fileName: "Regulamento-Compras-Contratacoes-Obras-Sociais-Pe-Romeu.pdf",
    },
  ];

  const handleDownload = (doc: DocItem) => {
    setDownloadingId(doc.id);

    try {
      // Dispara o download direto do PDF
      const link = document.createElement("a");
      link.href = doc.fileUrl;
      link.download = doc.fileName;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setDownloadedId(doc.id);
      setTimeout(() => {
        setDownloadingId(null);
      }, 500);
      setTimeout(() => {
        setDownloadedId(null);
      }, 3500);
    } catch {
      window.open(doc.fileUrl, "_blank");
      setDownloadingId(null);
    }
  };

  return (
    <section id="documentos" className="w-full py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-700 bg-blue-50 px-3.5 py-1 rounded-full mb-3 border border-blue-200/60">
            Transparência
          </span>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-[#1a2d5a] tracking-tight mb-4 font-serif">
            Documentos e Relatórios
          </h2>
          <p className="text-slate-600 text-sm md:text-base">
            Acesso público aos relatórios de impacto, prestação de contas e diretrizes institucionais.
          </p>
        </div>

        {/* Grade com os 5 Documentos do Figma */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {docs.map((doc) => {
            const isDownloading = downloadingId === doc.id;
            const isDone = downloadedId === doc.id;

            return (
              <div
                key={doc.id}
                className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs hover:shadow-md hover:border-blue-300 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-md tracking-wider ${doc.tagColor}`}>
                      {doc.tag}
                    </span>
                    <a
                      href={doc.fileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      title="Abrir PDF no navegador"
                      className="w-9 h-9 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 flex items-center justify-center transition-colors"
                    >
                      <FileText className="w-5 h-5" />
                    </a>
                  </div>

                  <h3 className="font-bold text-slate-850 text-base mb-2">
                    {doc.title}
                  </h3>
                  <p className="text-xs text-slate-600 leading-relaxed mb-6">
                    {doc.description}
                  </p>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => handleDownload(doc)}
                    disabled={isDownloading}
                    className={`w-full py-2.5 px-4 rounded-xl font-semibold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      isDone
                        ? "bg-emerald-600 text-white"
                        : isDownloading
                        ? "bg-slate-200 text-slate-600 cursor-wait"
                        : "bg-[#1b2a56] hover:bg-[#162347] text-white active:scale-95"
                    }`}
                  >
                    {isDone ? (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        <span>Download Concluído</span>
                      </>
                    ) : isDownloading ? (
                      <span>Baixando PDF...</span>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span>Baixar PDF</span>
                      </>
                    )}
                  </button>

                  <a
                    href={doc.fileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-center text-[11px] text-slate-500 hover:text-blue-700 hover:underline flex items-center justify-center gap-1 py-1 transition-colors"
                  >
                    <span>Visualizar no navegador</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
