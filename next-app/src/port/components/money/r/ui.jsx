"use client";
import { ChevronLeft, ChevronRight, Loader2 } from "lucide-react";
import { OperatorLogo } from "../OperatorPicker.jsx";

/** Design H-Money « façon transfert d'argent moderne » : cartes sobres, bouton bleu nuit arrondi, barre de progression fine. */
export const NAVY = "var(--color-ink)"; // suit le thème clair/sombre
export const btn = "w-full inline-flex items-center justify-center gap-2 rounded-full text-cream font-medium h-14 text-base transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:brightness-110";
export const btnOutline = "inline-flex items-center justify-center rounded-full border font-medium h-14 px-10 text-base transition-colors hover:bg-latte-soft";
export const field = "w-full rounded-lg border border-line bg-surface px-4 h-14 text-base text-ink placeholder:text-ink-faint focus:outline-none focus:border-coffee focus:ring-2 focus:ring-coffee/15";
export const bare = "flex-1 min-w-0 bg-transparent text-lg outline-none !shadow-none !ring-0 !border-0 text-ink";

export function Primary({ children, busy, ...p }) {
  return <button {...p} disabled={p.disabled || busy} className={`${btn} ${p.className || ""}`} style={{ background: NAVY }}>{busy && <Loader2 size={18} className="animate-spin" />}{children}</button>;
}

/** Cadre d'une étape : « Retour », barre de progression, contenu centré (500 px). */
export function Frame({ onBack, progress = 0, children, wide = false }) {
  return (
    <div className="rounded-[2rem] border border-line bg-surface px-4 sm:px-10 pt-5 pb-10 min-h-[420px]">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-1 font-bold text-sm" style={{ color: NAVY }}><ChevronLeft size={18} />Retour</button>
      <div className={`mx-auto mt-2 ${wide ? "max-w-[640px]" : "max-w-[500px]"}`}>
        <div className="h-1 rounded-full bg-line overflow-hidden mb-8"><div className="h-full rounded-full transition-all duration-300" style={{ width: `${Math.round(progress * 100)}%`, background: NAVY }} /></div>
        {children}
      </div>
    </div>
  );
}

export const H = ({ children, sub }) => <div className="mb-5"><h2 className="font-display text-2xl tracking-[-0.01em] text-ink">{children}</h2>{sub && <p className="text-sm text-ink-soft mt-1">{sub}</p>}</div>;

/** Ligne d'opérateur : logo + nom + chevron (liste de choix), ou sélection radio. */
export function OpRow({ op, label, onClick, selected }) {
  return (
    <button type="button" onClick={onClick} role="radio" aria-checked={!!selected} className={`w-full flex items-center gap-4 rounded-lg border bg-surface px-3 py-3 text-left transition-colors hover:border-coffee-light ${selected ? "border-2 border-coffee" : "border-line"}`}>
      <span className="w-[70px] h-[46px] rounded-md border border-line bg-white overflow-hidden flex items-center justify-center shrink-0"><OperatorLogo op={op} className="w-full h-full" /></span>
      <span className="flex-1 font-bold text-ink">{label}</span>
      <ChevronRight size={18} className="text-ink-soft" />
    </button>
  );
}

export function Row({ k, v, strong, tone }) {
  return <div className={`flex justify-between gap-4 py-1 ${strong ? "font-bold text-ink" : "text-ink"}`}><span>{k}</span><span className={`tabular-nums text-right ${tone === "good" ? "text-emerald-700" : ""}`}>{v}</span></div>;
}

export const SOON = [["NA", "Namibie"], ["TZ", "Tanzanie"], ["ZA", "Afrique du Sud"]];
export function SoonChips({ fr = true }) {
  return (
    <p className="text-xs text-ink-faint leading-relaxed">
      <span className="font-semibold text-ink-soft">{fr ? "Bientôt :" : "Coming soon:"}</span> {SOON.map(([, n]) => n).join(", ")}
    </p>
  );
}
