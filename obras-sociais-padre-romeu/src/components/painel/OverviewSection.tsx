"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  BarChart3,
  CalendarDays,
  Home,
  MessageSquare,
  RefreshCw,
  UserCheck,
  Users,
} from "lucide-react";
import {
  familiesApi,
  pastoralsApi,
  recipientsApi,
  reportsApi,
  reviewsApi,
} from "@/lib/api/endpoints";
import type { ActorDto, OverallMonthReportDto, OverdueReviewDto } from "@/lib/api/types";
import { errorMessage, formatDate } from "@/lib/api/format";
import { Banner, LoadingState, SectionHeader, secondaryBtnClass } from "./ui";

export type PainelTab =
  | "overview"
  | "recipients"
  | "families"
  | "pastorals"
  | "activities"
  | "reviews"
  | "reports"
  | "whatsapp"
  | "agents"
  | "account";

export default function OverviewSection({
  actor,
  onNavigate,
}: {
  actor: ActorDto;
  onNavigate: (tab: PainelTab) => void;
}) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [counts, setCounts] = useState({ recipients: 0, families: 0, pastorals: 0 });
  const [overdue, setOverdue] = useState<OverdueReviewDto[]>([]);
  const [monthlyReport, setMonthlyReport] = useState<OverallMonthReportDto | null>(null);

  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [recipients, families, pastorals, overdueList, overall] = await Promise.all([
        recipientsApi.list(),
        familiesApi.list(),
        pastoralsApi.list(),
        reviewsApi.listOverdue(),
        reportsApi.overall(year, month),
      ]);
      setCounts({
        recipients: recipients.length,
        families: families.length,
        pastorals: pastorals.length,
      });
      setOverdue(overdueList);
      setMonthlyReport(overall);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div>
      <SectionHeader
        title="Visão Geral"
        subtitle={`Resumo operacional das Obras Sociais Padre Romeu (${String(month).padStart(2, "0")}/${year})`}
        actions={
          <button type="button" onClick={load} className={secondaryBtnClass}>
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Atualizar</span>
          </button>
        }
      />

      {error && (
        <div className="mb-4">
          <Banner type="error" message={error} onClose={() => setError(null)} />
        </div>
      )}

      {loading ? (
        <LoadingState label="Carregando indicadores..." />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <button
              type="button"
              onClick={() => onNavigate("recipients")}
              className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-300 shadow-xs transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">Beneficiários</span>
                <Users className="w-5 h-5 text-blue-600" />
              </div>
              <p className="text-3xl font-bold text-[#1a2d5a]">{counts.recipients}</p>
              <p className="text-xs text-slate-500 mt-1">Cadastros registrados</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("families")}
              className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-300 shadow-xs transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">Famílias</span>
                <Home className="w-5 h-5 text-emerald-600" />
              </div>
              <p className="text-3xl font-bold text-[#1a2d5a]">{counts.families}</p>
              <p className="text-xs text-slate-500 mt-1">Núcleos familiares</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("pastorals")}
              className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-300 shadow-xs transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">Pastorais</span>
                <CalendarDays className="w-5 h-5 text-indigo-600" />
              </div>
              <p className="text-3xl font-bold text-[#1a2d5a]">{counts.pastorals}</p>
              <p className="text-xs text-slate-500 mt-1">Projetos sociais ativos</p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate("reviews")}
              className="text-left p-5 bg-white rounded-2xl border border-slate-200 hover:border-amber-300 shadow-xs transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-semibold text-slate-500">Revisões Vencidas</span>
                <AlertTriangle className="w-5 h-5 text-amber-600" />
              </div>
              <p className="text-3xl font-bold text-amber-700">{overdue.length}</p>
              <p className="text-xs text-slate-500 mt-1">Reavaliação anual (RN15)</p>
            </button>
          </div>

          {monthlyReport && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-base font-bold text-[#1a2d5a]">
                    Atendimentos do Mês Atual ({String(month).padStart(2, "0")}/{year})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Pessoas únicas atendidas em todas as pastorais (RN08)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate("reports")}
                  className={secondaryBtnClass}
                >
                  <BarChart3 className="w-3.5 h-3.5" />
                  <span>Ver relatórios</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                <div className="p-4 rounded-xl bg-blue-50/70 border border-blue-100">
                  <p className="text-xs font-semibold text-blue-900">Pessoas Únicas</p>
                  <p className="text-2xl font-bold text-[#1a2d5a] mt-1">
                    {monthlyReport.uniqueRecipients}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-600">Total de Atendimentos</p>
                  <p className="text-2xl font-bold text-slate-900 mt-1">
                    {monthlyReport.totalServices}
                  </p>
                </div>
                <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-100">
                  <p className="text-xs font-semibold text-amber-900">Sem Cadastro (Demanda Livre)</p>
                  <p className="text-2xl font-bold text-amber-800 mt-1">
                    {monthlyReport.unregisteredServices}
                  </p>
                </div>
              </div>

              {monthlyReport.byPastoral.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 pr-4 font-semibold">Pastoral</th>
                        <th className="py-2 px-3 font-semibold text-right">Pessoas Únicas</th>
                        <th className="py-2 px-3 font-semibold text-right">Atendimentos</th>
                        <th className="py-2 pl-3 font-semibold text-right">Sem Cadastro</th>
                      </tr>
                    </thead>
                    <tbody>
                      {monthlyReport.byPastoral.map((item) => (
                        <tr key={item.pastoralId} className="border-b border-slate-100">
                          <td className="py-2.5 pr-4 font-medium text-slate-800">{item.pastoralName}</td>
                          <td className="py-2.5 px-3 text-right font-semibold text-[#1a2d5a]">
                            {item.counts.uniqueRecipients}
                          </td>
                          <td className="py-2.5 px-3 text-right text-slate-700">
                            {item.counts.totalServices}
                          </td>
                          <td className="py-2.5 pl-3 text-right text-slate-500">
                            {item.counts.unregisteredServices}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-base font-bold text-[#1a2d5a]">
                  Revisões de Elegibilidade em Atraso
                </h2>
                <button
                  type="button"
                  onClick={() => onNavigate("reviews")}
                  className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer"
                >
                  Gerenciar
                </button>
              </div>
              {overdue.length === 0 ? (
                <p className="text-xs text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-xl p-3">
                  Nenhuma revisão anual vencida no momento.
                </p>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {overdue.slice(0, 6).map((item) => (
                    <li key={item.recipientId} className="py-2.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-semibold text-slate-800">{item.name}</p>
                        <p className="text-slate-500">
                          Última revisão: {item.lastReviewedAt ? formatDate(item.lastReviewedAt) : "Nunca revisado"}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 font-semibold">
                        Vencida em {formatDate(item.dueDate)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
              <h2 className="text-base font-bold text-[#1a2d5a] mb-3">Atalhos Rápidos</h2>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => onNavigate("activities")}
                  className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
                >
                  <CalendarDays className="w-4 h-4 text-[#1b2a56] mb-1.5" />
                  <p className="text-xs font-bold text-slate-800">Registrar Atendimento</p>
                  <p className="text-[11px] text-slate-500">Atividades, entregas e regularização</p>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("whatsapp")}
                  className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-emerald-600 mb-1.5" />
                  <p className="text-xs font-bold text-slate-800">Notificar WhatsApp</p>
                  <p className="text-[11px] text-slate-500">Doações, consultas e avisos</p>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate("recipients")}
                  className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
                >
                  <Users className="w-4 h-4 text-blue-600 mb-1.5" />
                  <p className="text-xs font-bold text-slate-800">Beneficiários</p>
                  <p className="text-[11px] text-slate-500">Cadastro, foto e autorizações</p>
                </button>
                {actor.accessLevel === "COORDENADOR" && (
                  <button
                    type="button"
                    onClick={() => onNavigate("agents")}
                    className="p-3.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-left cursor-pointer"
                  >
                    <UserCheck className="w-4 h-4 text-indigo-600 mb-1.5" />
                    <p className="text-xs font-bold text-slate-800">Agentes e Auditoria</p>
                    <p className="text-[11px] text-slate-500">Convites, níveis de acesso e logs</p>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
