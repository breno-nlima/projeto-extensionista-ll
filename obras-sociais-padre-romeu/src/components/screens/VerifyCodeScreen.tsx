"use client";

import React, { useState, useEffect } from "react";
import Header from "../Header";
import { Mail, Delete } from "lucide-react";

interface VerifyCodeScreenProps {
  onNavigate: (screen: string) => void;
  targetEmail?: string;
}

export default function VerifyCodeScreen({
  onNavigate,
  targetEmail = "Romeu_fonte@gmail.com",
}: VerifyCodeScreenProps) {
  const [digits, setDigits] = useState<string[]>(["1", "1", "1", ""]);
  const [secondsLeft, setSecondsLeft] = useState(94); // 01:34
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [secondsLeft]);

  const formatTimer = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${String(mins).padStart(2, "0")}:${String(remaining).padStart(2, "0")}`;
  };

  const handleKeyPress = (num: string) => {
    setDigits((prev) => {
      const next = [...prev];
      const emptyIdx = next.findIndex((d) => d === "");
      if (emptyIdx !== -1) {
        next[emptyIdx] = num;
        if (emptyIdx === 3) {
          // Completed code
          setTimeout(() => {
            setSuccessMsg("Código validado com sucesso!");
            setTimeout(() => onNavigate("login"), 1200);
          }, 300);
        }
      }
      return next;
    });
  };

  const handleDelete = () => {
    setDigits((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i >= 0; i--) {
        if (next[i] !== "") {
          next[i] = "";
          break;
        }
      }
      return next;
    });
  };

  const handleConfirm = () => {
    if (digits.every((d) => d !== "")) {
      setSuccessMsg("Código verificado! Redirecionando...");
      setTimeout(() => onNavigate("login"), 1000);
    }
  };

  const handleResend = () => {
    setSecondsLeft(94);
    setDigits(["", "", "", ""]);
    alert("Um novo código de verificação foi enviado para " + targetEmail);
  };

  return (
    <div className="flex flex-col min-h-full bg-white justify-between">
      <Header showBack onBack={() => onNavigate("recuperacao")} />

      <div className="px-6 pt-4 pb-2 flex flex-col items-center max-w-sm mx-auto w-full">
        <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-[#1a2d5a] mb-3">
          <Mail className="w-6 h-6 stroke-[2]" />
        </div>

        <h1 className="text-base sm:text-lg font-bold text-center text-[#1a2d5a] mb-1 tracking-tight">
          Verifique sua caixa de mensagens
        </h1>

        <p className="text-xs text-slate-500 text-center leading-relaxed mb-4">
          um código foi enviado para o e-mail<br />
          <strong className="text-slate-700 font-medium">{targetEmail}</strong>
        </p>

        {successMsg && (
          <div className="p-2 mb-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg text-center animate-fadeIn w-full">
            {successMsg}
          </div>
        )}

        {/* 4 Caixas de dígitos */}
        <div className="flex justify-center items-center gap-2.5 mb-3">
          {digits.map((digit, idx) => (
            <div
              key={idx}
              className={`w-11 h-12 rounded-lg flex items-center justify-center font-bold text-xl transition-all ${
                digit
                  ? "bg-[#1b2a56] text-white shadow-sm"
                  : "bg-slate-100 border border-slate-300 text-slate-800"
              }`}
            >
              {digit}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={handleResend}
          className="text-xs text-blue-600 hover:text-blue-800 hover:underline mb-1 cursor-pointer font-medium"
        >
          Reenviar código?
        </button>

        <p className="text-[11px] text-slate-500 mb-2">
          O código expira em:{" "}
          <span className="font-semibold text-slate-700">
            {formatTimer(secondsLeft)}
          </span>
        </p>
      </div>

      {/* Teclado numérico mobile da tela */}
      <div className="bg-[#1b2a56] text-white rounded-t-3xl pt-5 pb-6 px-8 shadow-inner w-full max-w-md mx-auto">
        <div className="grid grid-cols-3 gap-y-3.5 gap-x-6 text-center max-w-xs mx-auto">
          {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => handleKeyPress(key)}
              className="py-2.5 text-xl font-medium rounded-xl hover:bg-white/10 active:bg-white/20 transition-all cursor-pointer"
            >
              {key}
            </button>
          ))}

          <button
            type="button"
            onClick={handleConfirm}
            className="py-2.5 text-xl font-bold flex items-center justify-center text-blue-200 hover:bg-white/10 active:bg-white/20 rounded-xl transition-all cursor-pointer"
            title="Avançar"
          >
            &gt;
          </button>

          <button
            type="button"
            onClick={() => handleKeyPress("0")}
            className="py-2.5 text-xl font-medium rounded-xl hover:bg-white/10 active:bg-white/20 transition-all cursor-pointer"
          >
            0
          </button>

          <button
            type="button"
            onClick={handleDelete}
            className="py-2.5 text-xl flex items-center justify-center text-slate-200 hover:bg-white/10 active:bg-white/20 rounded-xl transition-all cursor-pointer"
            title="Apagar"
          >
            <Delete className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
