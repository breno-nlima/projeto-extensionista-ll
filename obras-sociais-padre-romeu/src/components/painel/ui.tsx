"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Info, Loader2, X } from "lucide-react";

export function Banner({
  type,
  message,
  onClose,
}: {
  type: "error" | "success" | "info" | "warning";
  message: string;
  onClose?: () => void;
}) {
  const styles = {
    error: "bg-rose-50 border-rose-200 text-rose-800",
    success: "bg-emerald-50 border-emerald-200 text-emerald-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
    warning: "bg-amber-50 border-amber-200 text-amber-900",
  }[type];

  const Icon = type === "success" ? CheckCircle2 : type === "info" ? Info : AlertCircle;

  return (
    <div className={`p-3.5 rounded-xl border text-xs font-medium flex items-start gap-2.5 ${styles}`}>
      <Icon className="w-4 h-4 shrink-0 mt-0.5" />
      <span className="flex-1 whitespace-pre-line">{message}</span>
      {onClose && (
        <button type="button" onClick={onClose} className="opacity-60 hover:opacity-100 cursor-pointer">
          <X className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}

export function Badge({
  children,
  tone = "slate",
}: {
  children: React.ReactNode;
  tone?: "slate" | "blue" | "emerald" | "amber" | "rose" | "purple";
}) {
  const styles = {
    slate: "bg-slate-100 text-slate-700 border-slate-200",
    blue: "bg-blue-50 text-blue-800 border-blue-200",
    emerald: "bg-emerald-50 text-emerald-800 border-emerald-200",
    amber: "bg-amber-50 text-amber-800 border-amber-200",
    rose: "bg-rose-50 text-rose-800 border-rose-200",
    purple: "bg-purple-50 text-purple-800 border-purple-200",
  }[tone];

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${styles}`}>
      {children}
    </span>
  );
}

export function SectionHeader({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
      <div>
        <h1 className="text-2xl font-bold text-[#1a2d5a] tracking-tight">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function LoadingState({ label = "Carregando..." }: { label?: string }) {
  return (
    <div className="py-12 flex flex-col items-center justify-center gap-2 text-slate-500 text-sm">
      <Loader2 className="w-6 h-6 animate-spin text-[#1b2a56]" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-slate-300 bg-slate-50/70">
      <p className="text-sm font-semibold text-slate-700">{title}</p>
      {description && <p className="text-xs text-slate-500 mt-1">{description}</p>}
    </div>
  );
}

export function Modal({
  open,
  title,
  onClose,
  children,
  maxWidth = "max-w-xl",
}: {
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className={`w-full ${maxWidth} max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden`}>
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <h3 className="text-base font-bold text-[#1a2d5a]">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
}

export const inputClass =
  "w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600";

export const labelClass = "block text-xs font-semibold text-slate-700 mb-1";

export const primaryBtnClass =
  "inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-[#1b2a56] hover:bg-[#162347] disabled:opacity-50 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer";

export const secondaryBtnClass =
  "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 disabled:opacity-50 text-slate-700 border border-slate-300 text-xs font-semibold transition-all cursor-pointer";

export const dangerBtnClass =
  "inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white text-xs font-semibold transition-all cursor-pointer";
