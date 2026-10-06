"use client";

import React, { useState } from "react";
import Header from "../Header";
import { Copy, Check, Building2, QrCode, X, HeartHandshake } from "lucide-react";

interface DonationScreenProps {
  onNavigate: (screen: string) => void;
}

export default function DonationScreen({ onNavigate }: DonationScreenProps) {
  const [copiedPix, setCopiedPix] = useState(false);
  const [showMpModal, setShowMpModal] = useState(false);
  const [selectedAmount, setSelectedAmount] = useState<number | string>(50);
  const [customAmount, setCustomAmount] = useState("");
  const [mpSuccess, setMpSuccess] = useState(false);

  const pixKey = "12.345.678/0001-90";

  const handleCopyPix = () => {
    navigator.clipboard?.writeText(pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2500);
  };

  const handleProcessDonation = () => {
    setMpSuccess(true);
    setTimeout(() => {
      setMpSuccess(false);
      setShowMpModal(false);
    }, 2000);
  };

  return (
    <div className="flex flex-col min-h-full bg-white relative">
      <Header showBack onBack={() => onNavigate("home")} />

      <div className="flex-1 px-5 pt-4 pb-10 max-w-sm mx-auto w-full flex flex-col justify-between">
        <div>
          <h1 className="text-xl font-bold text-center text-[#1a2d5a] mb-4 tracking-tight">
            Doações
          </h1>

          {/* Texto descritivo exato do Figma */}
          <p className="text-xs text-slate-600 text-justify leading-relaxed mb-6 px-1">
            Não importa o tamanho da sua contribuição - seja ela financeira ou material.
            Você pode nos ajudar com mantimentos não perecíveis, roupas e calçados em bom
            estado, doação de sangue e para o desenvolvimento e manutenção das nossas ações
            com doações diretas pelo Mercado Pago.
          </p>

          {/* Cards de Opções de Pagamento (PIX e Transferência) */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {/* Opção PIX */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-white shadow-xs hover:border-[#1a2d5a]/40 transition-all flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 mb-2">
                <QrCode className="w-5 h-5 stroke-[2]" />
              </div>

              <span className="text-xs font-bold text-slate-800 mb-1">
                PIX
              </span>
              <span className="text-[10px] text-slate-500 mb-2.5 font-mono break-all">
                {pixKey}
              </span>

              <button
                type="button"
                onClick={handleCopyPix}
                className="w-full py-1.5 px-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[10px] font-semibold flex items-center justify-center gap-1 transition-all cursor-pointer"
              >
                {copiedPix ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-600 stroke-[3]" />
                    <span className="text-emerald-700">Copiado!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3 h-3 text-slate-600" />
                    <span>Copiar chave</span>
                  </>
                )}
              </button>
            </div>

            {/* Opção Transferência Bancária */}
            <div className="p-3.5 rounded-2xl border border-slate-200 bg-white shadow-xs hover:border-[#1a2d5a]/40 transition-all flex flex-col items-center text-center">
              <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center text-blue-700 mb-2">
                <Building2 className="w-5 h-5 stroke-[2]" />
              </div>

              <span className="text-xs font-bold text-slate-800 mb-1">
                Transferência
              </span>
              <span className="text-[10px] text-slate-500 leading-tight mb-2">
                Banco do Brasil<br />
                Ag: 1234-5 | CC: 98765-4<br />
                CNPJ: 12.345.678/0001-90
              </span>

              <span className="text-[9px] text-slate-400 font-medium">
                Conta Institucional
              </span>
            </div>
          </div>
        </div>

        {/* Botão Amarelo do Mercado Pago */}
        <div className="w-full pt-2">
          <button
            type="button"
            onClick={() => setShowMpModal(true)}
            className="w-full py-3.5 px-4 rounded-full bg-[#FFE600] hover:bg-[#F5DC00] active:scale-[0.98] text-slate-900 font-bold text-sm shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2 border border-[#E6CF00]"
          >
            <HeartHandshake className="w-4 h-4 text-blue-900" />
            <span>Doe pelo Mercado Pago</span>
          </button>
          <p className="text-[10px] text-center text-slate-400 mt-2">
            Pagamento 100% seguro via Cartão, Pix ou Boleto
          </p>
        </div>
      </div>

      {/* Modal Mercado Pago de Doação */}
      {showMpModal && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 backdrop-blur-xs">
          <div className="bg-white rounded-2xl max-w-sm w-full p-5 shadow-xl border border-slate-100 animate-fadeIn">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-[#FFE600] flex items-center justify-center">
                  <HeartHandshake className="w-4 h-4 text-blue-900" />
                </div>
                <h3 className="text-sm font-bold text-slate-900">
                  Doar via Mercado Pago
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowMpModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 mb-3">
              Escolha o valor da sua contribuição para as Obras Sociais:
            </p>

            {/* Valores rápidos */}
            <div className="grid grid-cols-4 gap-2 mb-3">
              {[20, 50, 100, 200].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => {
                    setSelectedAmount(val);
                    setCustomAmount("");
                  }}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                    selectedAmount === val && !customAmount
                      ? "border-[#1b2a56] bg-blue-50 text-[#1b2a56]"
                      : "border-slate-200 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  R$ {val}
                </button>
              ))}
            </div>

            <div className="mb-4">
              <label className="text-[11px] font-semibold text-slate-600 block mb-1">
                Ou digite outro valor:
              </label>
              <input
                type="number"
                placeholder="Ex: 35.00"
                value={customAmount}
                onChange={(e) => {
                  setCustomAmount(e.target.value);
                  setSelectedAmount(e.target.value);
                }}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl focus:outline-none focus:border-[#1a2d5a]"
              />
            </div>

            {mpSuccess ? (
              <div className="p-3 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs text-center font-semibold animate-fadeIn">
                Redirecionando para o Mercado Pago...
              </div>
            ) : (
              <button
                type="button"
                onClick={handleProcessDonation}
                className="w-full py-3 bg-[#FFE600] hover:bg-[#F5DC00] text-slate-900 font-bold text-xs rounded-xl shadow-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <span>Continuar para Pagamento (R$ {customAmount || selectedAmount})</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
