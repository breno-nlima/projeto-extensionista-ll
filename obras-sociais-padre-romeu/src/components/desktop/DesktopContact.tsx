"use client";

import React from "react";
import { MapPin, Phone, Mail } from "lucide-react";
import { FaInstagram } from "react-icons/fa6";

export default function DesktopContact() {
  const addresses = [
    {
      title: "Sede",
      address: "Rua Conde de Irajá, 1052 – Torre, Recife – PE",
      cep: "CEP: 50710-310",
    },
    {
      title: "Ambulatório Santa Luzia",
      address: "Rua José de Holanda, 1025 – Torre, Recife – PE",
      cep: "CEP: 50710-140",
    },
    {
      title: "Espaço de Cursos Mafalda da Mata",
      address: "Rua Aiapuá, 14 – QD J-2A – Torre, Recife – PE",
      cep: "CEP: 50620-590",
    },
  ];

  return (
    <section id="contato" className="w-full py-16 lg:py-20 bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-6">
        {/* Cabeçalho */}
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="inline-block text-xs uppercase tracking-widest font-bold text-blue-700 bg-blue-50 px-3.5 py-1 rounded-full mb-3 border border-blue-200/60">
            Entre em contato
          </span>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-[#1a2d5a] tracking-tight mb-4 font-serif">
            Contato e Localização
          </h2>
          <p className="text-slate-600 text-sm md:text-base">
            Visite nossos polos de atendimento ou entre em contato com nossa equipe.
          </p>
        </div>

        {/* 2 Colunas: Informações e Mapa do Figma */}
        <div className="grid lg:grid-cols-12 gap-10 items-stretch">
          {/* Informações de Contato (7 Colunas) */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
            {/* Endereços */}
            <div className="space-y-4">
              {addresses.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-slate-50 p-5 rounded-2xl border border-slate-200 flex items-start gap-3.5 hover:border-blue-300 transition-all"
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center shrink-0 mt-0.5">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-850 text-sm">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {item.address}
                    </p>
                    <span className="text-[11px] font-semibold text-slate-400 block mt-0.5">
                      {item.cep}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Canais Diretos: Telefones, E-mail, Instagram */}
            <div className="grid sm:grid-cols-3 gap-3 pt-2">
              <a
                href="tel:81989457785"
                className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col items-center text-center hover:border-blue-300 transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
                  <Phone className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 uppercase">Telefones</span>
                <span className="text-xs font-semibold text-slate-800 mt-1">(81) 98945-7785</span>
                <span className="text-[11px] text-slate-500">(81) 3225-9194</span>
              </a>

              <a
                href="mailto:obrassociaispadreromeu@gmail.com"
                className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col items-center text-center hover:border-blue-300 transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center mb-2">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 uppercase">E-mail</span>
                <span className="text-[11px] font-semibold text-slate-800 mt-1 break-all">
                  obrassociais...
                </span>
                <span className="text-[10px] text-blue-600 mt-0.5">Enviar mensagem</span>
              </a>

              <a
                href="https://instagram.com/obrassociaisperomeu"
                target="_blank"
                rel="noopener noreferrer"
                className="bg-slate-50 p-4 rounded-xl border border-slate-200 flex flex-col items-center text-center hover:border-pink-300 transition-all group"
              >
                <div className="w-8 h-8 rounded-lg bg-pink-100 text-pink-700 flex items-center justify-center mb-2">
                  <FaInstagram className="w-4 h-4" />
                </div>
                <span className="text-[11px] font-bold text-slate-500 uppercase">Instagram</span>
                <span className="text-xs font-semibold text-slate-800 mt-1">@obrassociaisperomeu</span>
                <span className="text-[10px] text-pink-600 mt-0.5">Seguir perfil</span>
              </a>
            </div>
          </div>

          {/* Coluna do Mapa (5 Colunas) */}
          <div className="lg:col-span-5 bg-slate-100 rounded-3xl border border-slate-300 overflow-hidden min-h-[380px] relative shadow-inner">
            <iframe
              title="Mapa da Sede Obras Sociais Padre Romeu"
              src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3950.4073046759714!2d-34.9126425!3d-8.0598858!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x7ab18e11a364bb7%3A0xb3574c7cf4c17b8!2sR.%20Conde%20de%20Iraj%C3%A1%2C%201052%20-%20Torre%2C%20Recife%20-%20PE%2C%2050710-310!5e0!3m2!1spt-BR!2sbr!4v1700000000000!5m2!1spt-BR!2sbr"
              className="w-full h-full min-h-[380px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
