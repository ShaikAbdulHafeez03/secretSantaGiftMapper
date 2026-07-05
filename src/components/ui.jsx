import React, { useState } from "react";
import { Loader2, Copy, Check, AlertCircle } from "lucide-react";

const BUTTON_VARIANTS = {
  primary:
    "bg-berry-600 hover:bg-berry-700 text-white shadow-lg shadow-berry-600/25 active:scale-[0.98]",
  pine: "bg-pine-800 hover:bg-pine-900 text-white shadow-lg shadow-pine-900/20 active:scale-[0.98]",
  gold: "bg-gold-500 hover:bg-gold-600 text-pine-950 shadow-lg shadow-gold-500/30 active:scale-[0.98]",
  outline:
    "border-2 border-pine-800 text-pine-800 hover:bg-pine-800 hover:text-white active:scale-[0.98]",
  ghost: "text-pine-800 hover:bg-pine-100 active:scale-[0.98]",
  subtle: "bg-snow-100 hover:bg-snow-200 text-pine-900 border border-snow-200",
};

export function Button({ variant = "primary", loading, className = "", children, ...props }) {
  return (
    <button
      {...props}
      disabled={props.disabled || loading}
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-bold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:active:scale-100 ${BUTTON_VARIANTS[variant]} ${className}`}
    >
      {loading && <Loader2 className="w-5 h-5 animate-spin" />}
      {children}
    </button>
  );
}

export function Card({ className = "", children, ...props }) {
  return (
    <div
      {...props}
      className={`bg-white rounded-2xl border border-snow-200 shadow-xl shadow-pine-950/5 ${className}`}
    >
      {children}
    </div>
  );
}

export function Field({ label, hint, optional, children }) {
  return (
    <label className="block text-left">
      <span className="block text-sm font-bold text-pine-900 mb-1.5">
        {label}
        {optional && <span className="ml-1.5 font-semibold text-pine-400 text-xs">optional</span>}
      </span>
      {children}
      {hint && <span className="block mt-1 text-xs text-pine-500">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full px-4 py-3 rounded-xl border border-snow-200 bg-snow-50 text-pine-950 placeholder:text-pine-300 focus:border-pine-500 focus:ring-4 focus:ring-pine-100 focus:bg-white transition-all outline-none";

export function Badge({ tone = "pine", children }) {
  const tones = {
    pine: "bg-pine-100 text-pine-800",
    gold: "bg-gold-100 text-gold-700",
    berry: "bg-berry-100 text-berry-700",
    neutral: "bg-snow-100 text-pine-600",
  };
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide ${tones[tone]}`}
    >
      {children}
    </span>
  );
}

export function ErrorNote({ children }) {
  if (!children) return null;
  return (
    <div className="animate-pop-in flex items-start gap-2 rounded-xl bg-berry-50 border border-berry-200 px-4 py-3 text-sm text-berry-800">
      <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
      <span>{children}</span>
    </div>
  );
}

export function CopyButton({ text, label = "Copy" }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button
      onClick={copy}
      className="inline-flex items-center gap-1.5 rounded-lg bg-pine-800 hover:bg-pine-900 text-white text-sm font-bold px-3 py-2 transition-colors"
    >
      {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
      {copied ? "Copied!" : label}
    </button>
  );
}

export function Spinner({ label }) {
  return (
    <div className="flex flex-col items-center gap-3 py-12 text-pine-500">
      <Loader2 className="w-8 h-8 animate-spin" />
      {label && <p className="text-sm font-semibold">{label}</p>}
    </div>
  );
}
