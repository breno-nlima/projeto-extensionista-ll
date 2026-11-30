"use client";

import React, { useEffect, useState } from "react";
import { BarChart3, RefreshCw } from "lucide-react";
import { pastoralsApi, reportsApi } from "@/lib/api/endpoints";
import type {
  ActorDto,
  AnnualReportDto,
  OverallMonthReportDto,
  PastoralDto,
  PastoralMonthReportDto,
  RiskReportDto,
} from "@/lib/api/types";
import { errorMessage } from "@/lib/api/format";
import { Banner, LoadingState, SectionHeader, inputClass, labelClass, primaryBtnClass } from "./ui";

type ReportTab = "overall" | "annual" | "pastoral" | "risk";

const MONTHS = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];

export default function ReportsSection({ actor }: { actor: ActorDto }) {
  const canSeeRisk = actor.accessLevel === "COORDENADOR" || actor.accessLevel === "EQUIPE_MEDICA";

  const now = new Date();
  const [tab, setTab] = useState<ReportTab>("overall");
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [pastorals, setPastorals] = useState<PastoralDto[]>([]);
  const [pastoralId, setPastoralId] = useState<string>("");
  const [riskMonth, setRiskMonth] = useState<string>("");

  const [overall, setOverall] = useState<OverallMonthReportDto | null>(null);
  const [annual, setAnnual] = useState<AnnualReportDto | null>(null);
  const [pastoralReport, setPastoralReport] = useState<PastoralMonthReportDto | null>(null);
  const [riskReport, setRiskReport] = useState<RiskReportDto | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    pastoralsApi
      .list()
      .then((list) => {
        setPastorals(list);
        if (list.length > 0) setPastoralId(String(list[0].id));
      })
      .catch(() => undefined);
  }, []);

  const loadReport = async () => {
    setLoading(true);
    setError(null);
    try {
      if (tab === "overall") {
        setOverall(await reportsApi.overall(year, month));
      } else if (tab === "annual") {
        setAnnual(await reportsApi.annual(year));
      } else if (tab === "pastoral") {
        if (!pastoralId) {
          setError("Selecione uma pastoral.");
          return;
        }
        setPastoralReport(await reportsApi.pastoralMonthly(Number(pastoralId), year, month));
      } else if (tab === "risk" && canSeeRisk) {
        setRiskReport(
          await reportsApi.risk({
            year,
            month: riskMonth ? Number(riskMonth) : undefined,
            pastoralId: pastoralId ? Number(pastoralId) : undefined,
          })
        );
      }
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (tab !== "pastoral" || pastoralId) {
      loadReport();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  return (
    <div>
      <SectionHeader
        title="Relatórios Gerenciais"
        subtitle="Contagem de pessoas únicas atendidas por mês (RN08/RN09), prestação de contas anual (RN10) e mapa de risco (RN11)"
      />

      <div className="flex flex-wrap gap-2 mb-5">
        {(
          [
            ["overall", "Mensal Geral (RN08)"],
            ["annual", "Anual (RN10)"],
            ["pastoral", "Por Pastoral (RN09)"],
            ...(canSeeRisk ? [["risk", "Por Nível de Risco (RN11)"]] : []),
          ] as [ReportTab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={
              tab === key
                ? primaryBtnClass
                : "px-3.5 py-2 rounded-xl bg-white border border-slate-300 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
            }
          >
            {label}
          </button>
        ))}
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-5 flex flex-wrap items-end gap-3">
        <div className="w-28">
          <label className={labelClass}>Ano</label>
          <input
            type="number"
            min={2000}
            max={2100}
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className={inputClass}
          />
        </div>

        {(tab === "overall" || tab === "pastoral") && (
          <div className="w-44">
            <label className={labelClass}>Mês</label>
            <select value={month} onChange={(e) => setMonth(Number(e.target.value))} className={inputClass}>
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx + 1}>{m}</option>
              ))}
            </select>
          </div>
        )}

        {tab === "risk" && (
          <div className="w-44">
            <label className={labelClass}>Mês (opcional)</label>
            <select value={riskMonth} onChange={(e) => setRiskMonth(e.target.value)} className={inputClass}>
              <option value="">Ano inteiro</option>
              {MONTHS.map((m, idx) => (
                <option key={m} value={idx + 1}>{m}</option>
              ))}
            </select>
          </div>
        )}

        {(tab === "pastoral" || tab === "risk") && (
          <div className="w-64">
            <label className={labelClass}>
              Pastoral {tab === "risk" ? "(opcional)" : "*"}
            </label>
            <select value={pastoralId} onChange={(e) => setPastoralId(e.target.value)} className={inputClass}>
              {tab === "risk" && <option value="">Todas as pastorais</option>}
              {pastorals.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
          </div>
        )}

        <button type="button" onClick={loadReport} className={primaryBtnClass}>
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Gerar Relatório</span>
        </button>
      </div>

      {error && (
        <div className="mb-4">
          <Banner type="error" message={error} onClose={() => setError(null)} />
        </div>
      )}

      {loading ? (
        <LoadingState label="Calculando relatório..." />
      ) : (
        <>
          {tab === "overall" && overall && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                  <p className="text-xs font-semibold text-blue-900">Pessoas Únicas</p>
                  <p className="text-3xl font-bold text-[#1a2d5a] mt-1">{overall.uniqueRecipients}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-600">Total de Atendimentos</p>
                  <p className="text-3xl font-bold text-slate-900 mt-1">{overall.totalServices}</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                  <p className="text-xs font-semibold text-amber-900">Sem Cadastro</p>
                  <p className="text-3xl font-bold text-amber-800 mt-1">{overall.unregisteredServices}</p>
                </div>
              </div>
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="py-2">Pastoral</th>
                    <th className="py-2 text-right">Pessoas Únicas</th>
                    <th className="py-2 text-right">Total Atendimentos</th>
                    <th className="py-2 text-right">Sem Cadastro</th>
                  </tr>
                </thead>
                <tbody>
                  {overall.byPastoral.map((row) => (
                    <tr key={row.pastoralId} className="border-b border-slate-100">
                      <td className="py-2.5 font-semibold text-slate-800">{row.pastoralName}</td>
                      <td className="py-2.5 text-right font-bold text-[#1a2d5a]">{row.counts.uniqueRecipients}</td>
                      <td className="py-2.5 text-right">{row.counts.totalServices}</td>
                      <td className="py-2.5 text-right text-slate-500">{row.counts.unregisteredServices}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === "annual" && annual && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <h2 className="text-base font-bold text-[#1a2d5a] flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  <span>Consolidado Anual {annual.year}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                    <p className="text-xs font-semibold text-blue-900">Pessoas Únicas no Ano</p>
                    <p className="text-3xl font-bold text-[#1a2d5a] mt-1">{annual.uniqueRecipients}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <p className="text-xs font-semibold text-slate-600">Total de Atendimentos</p>
                    <p className="text-3xl font-bold text-slate-900 mt-1">{annual.totalServices}</p>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                    <p className="text-xs font-semibold text-amber-900">Sem Cadastro</p>
                    <p className="text-3xl font-bold text-amber-800 mt-1">{annual.unregisteredServices}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <h3 className="text-sm font-bold text-[#1a2d5a] mb-3">Evolução Mensal</h3>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 text-left">Mês</th>
                        <th className="py-2 text-right">Únicos</th>
                        <th className="py-2 text-right">Atendimentos</th>
                        <th className="py-2 text-right">Sem Cad.</th>
                      </tr>
                    </thead>
                    <tbody>
                      {annual.byMonth.map((m) => (
                        <tr key={m.month} className="border-b border-slate-100">
                          <td className="py-2 font-medium text-slate-700">{MONTHS[m.month - 1]}</td>
                          <td className="py-2 text-right font-bold text-[#1a2d5a]">{m.counts.uniqueRecipients}</td>
                          <td className="py-2 text-right">{m.counts.totalServices}</td>
                          <td className="py-2 text-right text-slate-500">{m.counts.unregisteredServices}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="bg-white rounded-2xl border border-slate-200 p-5">
                  <h3 className="text-sm font-bold text-[#1a2d5a] mb-3">Por Pastoral ({annual.year})</h3>
                  <table className="w-full text-xs">
                    <thead>
                      <tr className="border-b border-slate-200 text-slate-500">
                        <th className="py-2 text-left">Pastoral</th>
                        <th className="py-2 text-right">Únicos</th>
                        <th className="py-2 text-right">Atendimentos</th>
                      </tr>
                    </thead>
                    <tbody>
                      {annual.byPastoral.map((p) => (
                        <tr key={p.pastoralId} className="border-b border-slate-100">
                          <td className="py-2 font-medium text-slate-700">{p.pastoralName}</td>
                          <td className="py-2 text-right font-bold text-[#1a2d5a]">{p.counts.uniqueRecipients}</td>
                          <td className="py-2 text-right">{p.counts.totalServices}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {tab === "pastoral" && pastoralReport && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6">
              <h2 className="text-base font-bold text-[#1a2d5a] mb-4">
                {pastoralReport.pastoralName} — {MONTHS[pastoralReport.month - 1]}/{pastoralReport.year}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 rounded-xl bg-blue-50 border border-blue-100">
                  <p className="text-xs font-semibold text-blue-900">Pessoas Únicas</p>
                  <p className="text-3xl font-bold text-[#1a2d5a] mt-1">{pastoralReport.uniqueRecipients}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-600">Total de Atendimentos</p>
                  <p className="text-3xl font-bold text-slate-900 mt-1">{pastoralReport.totalServices}</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-100">
                  <p className="text-xs font-semibold text-amber-900">Sem Cadastro</p>
                  <p className="text-3xl font-bold text-amber-800 mt-1">{pastoralReport.unregisteredServices}</p>
                </div>
              </div>
            </div>
          )}

          {tab === "risk" && riskReport && canSeeRisk && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
              <h2 className="text-base font-bold text-[#1a2d5a]">
                Vulnerabilidade — {riskReport.month ? `${MONTHS[riskReport.month - 1]}/` : "Ano "}{riskReport.year}
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200">
                  <p className="text-xs font-semibold text-rose-800">Risco Alto</p>
                  <p className="text-2xl font-bold text-rose-900 mt-1">{riskReport.overall.byRisk.ALTO}</p>
                </div>
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <p className="text-xs font-semibold text-amber-800">Risco Médio</p>
                  <p className="text-2xl font-bold text-amber-900 mt-1">{riskReport.overall.byRisk.MEDIO}</p>
                </div>
                <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200">
                  <p className="text-xs font-semibold text-emerald-800">Risco Baixo</p>
                  <p className="text-2xl font-bold text-emerald-900 mt-1">{riskReport.overall.byRisk.BAIXO}</p>
                </div>
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-xs font-semibold text-slate-600">Não Classificado</p>
                  <p className="text-2xl font-bold text-slate-800 mt-1">{riskReport.overall.byRisk.NAO_CLASSIFICADO}</p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-2">Pastoral</th>
                      <th className="py-2 text-right">Únicos</th>
                      <th className="py-2 text-right text-rose-700">Alto</th>
                      <th className="py-2 text-right text-amber-700">Médio</th>
                      <th className="py-2 text-right text-emerald-700">Baixo</th>
                      <th className="py-2 text-right">N/C</th>
                    </tr>
                  </thead>
                  <tbody>
                    {riskReport.byPastoral.map((row) => (
                      <tr key={row.pastoralId} className="border-b border-slate-100">
                        <td className="py-2.5 font-semibold text-slate-800">{row.pastoralName}</td>
                        <td className="py-2.5 text-right font-bold">{row.uniqueRecipients}</td>
                        <td className="py-2.5 text-right font-semibold text-rose-700">{row.byRisk.ALTO}</td>
                        <td className="py-2.5 text-right font-semibold text-amber-700">{row.byRisk.MEDIO}</td>
                        <td className="py-2.5 text-right font-semibold text-emerald-700">{row.byRisk.BAIXO}</td>
                        <td className="py-2.5 text-right text-slate-500">{row.byRisk.NAO_CLASSIFICADO}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
