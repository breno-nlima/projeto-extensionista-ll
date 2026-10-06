"use client";

import React, { useState } from "react";
import Header from "../Header";
import { FileText, Download, CheckCircle, ExternalLink, X } from "lucide-react";

interface DocumentsScreenProps {
  onNavigate: (screen: string) => void;
}

interface DocumentItem {
  id: number;
  title: string;
  category: string;
  tagColor: string;
  date: string;
  size: string;
  description: string;
}

export default function DocumentsScreen({ onNavigate }: DocumentsScreenProps) {
  const [downloadingId, setDownloadingId] = useState<number | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<string | null>(null);
  const [viewingDoc, setViewingDoc] = useState<DocumentItem | null>(null);

  const docs: DocumentItem[] = [
    {
      id: 1,
      title: "Relatório Anual 2025",
      category: "TRANSPARÊNCIA",
      tagColor: "border-blue-400 text-blue-600 bg-blue-50/50",
      date: "Jan/2026",
      size: "2.4 MB",
      description: "Demonstrativo detalhado de todas as atividades, metas atingidas, número de atendimentos e impacto social gerado durante o exercício de 2025.",
    },
    {
      id: 2,
      title: "Prestação de Contas 2025",
      category: "FISCAL",
      tagColor: "border-emerald-400 text-emerald-600 bg-emerald-50/50",
      date: "Dez/2025",
      size: "1.8 MB",
      description: "Balanço patrimonial, demonstrativo de receitas de doações, despesas operacionais e parecer fiscal do conselho curador.",
    },
    {
      id: 3,
      title: "Planejamento 2025",
      category: "PLANEJAMENTO",
      tagColor: "border-amber-400 text-amber-600 bg-amber-50/50",
      date: "Fev/2025",
      size: "1.2 MB",
      description: "Plano plurianual com metas prioritárias para ampliação dos ambulatórios e novos cursos profissionalizantes na comunidade.",
    },
    {
      id: 4,
      title: "Estatuto Social",
      category: "INSTITUCIONAL",
      tagColor: "border-purple-400 text-purple-600 bg-purple-50/50",
      date: "Vigente",
      size: "950 KB",
      description: "Estatuto constitutivo das Obras Sociais Pe. Romeu da Fonte, registrado em cartório com diretrizes e estrutura de governança.",
    },
    {
      id: 5,
      title: "Regulamento de Voluntariado",
      category: "REGULAMENTO",
      tagColor: "border-indigo-400 text-indigo-600 bg-indigo-50/50",
      date: "Vigente",
      size: "680 KB",
      description: "Normas de conduta, direitos, deveres e termo de adesão ao serviço voluntário conforme Lei Federal nº 9.608/1998.",
    },
  ];

  const handleDownload = (doc: DocumentItem) => {
    setDownloadingId(doc.id);
    setTimeout(() => {
      setDownloadingId(null);
      setDownloadSuccess(`Download concluído: ${doc.title}.pdf`);
      setTimeout(() => setDownloadSuccess(null), 3000);
    }, 1000);
  };

  return (
    <div className="flex flex-col min-h-full bg-white relative">
      <Header showBack onBack={() => onNavigate("home")} />

      <div className="flex-1 px-5 pt-4 pb-10 max-w-sm mx-auto w-full">
        <h1 className="text-xl font-bold text-center text-[#1a2d5a] mb-5 tracking-tight">
          Documentos e Relatórios
        </h1>

        {downloadSuccess && (
          <div className="p-3 mb-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center gap-2 animate-fadeIn shadow-xs">
            <CheckCircle className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="font-medium">{downloadSuccess}</span>
          </div>
        )}

        {/* Grade de 2 colunas no estilo do Figma */}
        <div className="grid grid-cols-2 gap-3.5">
          {docs.map((doc) => (
            <div
              key={doc.id}
              className="p-3.5 rounded-2xl border border-slate-200 bg-white hover:border-[#1a2d5a]/40 hover:shadow-xs transition-all flex flex-col justify-between items-center text-center"
            >
              {/* Ícone de documento em moldura suave */}
              <div className="w-12 h-12 rounded-xl bg-blue-50/70 border border-blue-100 flex items-center justify-center text-[#1b2a56] mb-2.5">
                <FileText className="w-6 h-6 stroke-[1.8]" />
              </div>

              {/* Tag / Categoria */}
              <span
                className={`text-[9px] font-bold px-2 py-0.5 rounded-md border tracking-wider mb-1.5 uppercase ${doc.tagColor}`}
              >
                {doc.category}
              </span>

              {/* Título do Documento */}
              <h2 className="text-xs font-bold text-slate-800 leading-tight mb-3">
                {doc.title}
              </h2>

              {/* Botões de Ação */}
              <div className="flex flex-col gap-1.5 w-full mt-auto">
                <button
                  type="button"
                  onClick={() => handleDownload(doc)}
                  disabled={downloadingId === doc.id}
                  className="w-full py-1.5 px-2 bg-[#1b2a56] hover:bg-[#162347] active:scale-95 text-white rounded-lg text-[11px] font-medium flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:opacity-60"
                >
                  <Download className="w-3 h-3" />
                  <span>{downloadingId === doc.id ? "Baixando..." : "Baixar PDF"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewingDoc(doc)}
                  className="text-[10px] text-slate-500 hover:text-slate-800 hover:underline cursor-pointer"
                >
                  Visualizar detalhes
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal de Detalhes do Documento */}
      {viewingDoc && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-slate-100 animate-fadeIn">
            <div className="flex justify-between items-start mb-2">
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${viewingDoc.tagColor}`}>
                {viewingDoc.category}
              </span>
              <button
                type="button"
                onClick={() => setViewingDoc(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h3 className="text-base font-bold text-slate-900 mb-2">
              {viewingDoc.title}
            </h3>

            <div className="flex items-center gap-3 text-xs text-slate-500 mb-3">
              <span>Atualizado: {viewingDoc.date}</span>
              <span>•</span>
              <span>Tamanho: {viewingDoc.size}</span>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed mb-4">
              {viewingDoc.description}
            </p>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  handleDownload(viewingDoc);
                  setViewingDoc(null);
                }}
                className="flex-1 py-2.5 bg-[#1b2a56] text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Oficial</span>
              </button>
              <button
                type="button"
                onClick={() => setViewingDoc(null)}
                className="px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl text-xs font-medium cursor-pointer"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
