"use client";

import React, { useState } from "react";
import { Heart, Copy, Check, CreditCard, Landmark, QrCode } from "lucide-react";

export default function DesktopDonation() {
  const [copiedPix, setCopiedPix] = useState(false);
  const [copiedBank, setCopiedBank] = useState(false);

  const pixKey = "obrassociaispadreromeu@gmail.com";
  const bankInfo = "SICOOB (756) • Ag: 4293 • CC: 206.715-3";

  const handleCopyPix = () => {
    navigator.clipboard.writeText(pixKey);
    setCopiedPix(true);
    setTimeout(() => setCopiedPix(false), 2500);
  };

  const handleCopyBank = () => {
    navigator.clipboard.writeText(bankInfo);
    setCopiedBank(true);
    setTimeout(() => setCopiedBank(false), 2500);
  };

  return (
    <section id="doacao" className="w-full py-16 lg:py-20 bg-gradient-to-r from-blue-700 via-blue-600 to-indigo-700 text-white relative overflow-hidden">
      {/* Elementos decorativos de fundo */}
      <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-blue-900/40 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-5xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-white/15 text-white mb-5 backdrop-blur-xs">
            <Heart className="w-7 h-7 fill-white/80" />
          </div>
          <h2 className="text-3xl lg:text-4xl font-extrabold tracking-tight mb-6 font-serif">
            Faça Parte Desta Transformação
          </h2>
          <p className="text-blue-100 text-base md:text-lg leading-relaxed font-light">
            Não importa o tamanho da sua contribuição seja ela financeira ou material. 
            Você pode doar também alimentos não perecíveis, insumos alimentícios perecíveis, 
            objetos e roupas para o Bazar e materiais para cursos. Quando você doa, você planta sementes de um futuro.
          </p>
        </div>

        {/* Caixas de Doação Lado a Lado do Figma */}
        <div className="grid md:grid-cols-2 gap-6 max-w-3xl mx-auto mb-10">
          {/* Caixa PIX */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl flex flex-col justify-between hover:bg-white/15 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold">
                <QrCode className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs uppercase font-extrabold text-blue-200 tracking-wider">
                  Chave PIX (E-mail)
                </span>
                <h3 className="font-bold text-white text-sm break-all">
                  {pixKey}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyPix}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-white text-blue-800 hover:bg-blue-50 font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-xs"
            >
              {copiedPix ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Chave PIX Copiada!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-blue-700" />
                  <span>Copiar Chave PIX</span>
                </>
              )}
            </button>
          </div>

          {/* Caixa Transferência Bancária SICOOB */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 p-6 rounded-2xl flex flex-col justify-between hover:bg-white/15 transition-all">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-white text-blue-700 flex items-center justify-center font-bold">
                <Landmark className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs uppercase font-extrabold text-blue-200 tracking-wider">
                  Transferência Bancária
                </span>
                <h3 className="font-bold text-white text-sm">
                  {bankInfo}
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopyBank}
              className="w-full mt-2 py-2.5 px-4 rounded-xl bg-white/90 hover:bg-white text-blue-900 font-semibold text-xs flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-xs"
            >
              {copiedBank ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Dados Bancários Copiados!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-blue-800" />
                  <span>Copiar Dados SICOOB</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Botão de Destaque: Mercado Pago */}
        <div className="text-center">
          <a
            href="https://www.mercadopago.com.br"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-8 py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-900 font-extrabold text-sm shadow-lg hover:shadow-xl transition-all active:scale-95 cursor-pointer"
          >
            <CreditCard className="w-4 h-4 text-slate-900" />
            <span>Doe pelo Mercado Pago</span>
          </a>
        </div>
      </div>
    </section>
  );
}
