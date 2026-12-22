"use client";
import { useEffect, useState } from "react";
import { ArrowLeftRight, Banknote, ChevronRight, FileText, HandCoins, History, Repeat2, Route, Send, ShieldCheck } from "lucide-react";
import { api } from "../../../lib/api.js";
import { FLAG } from "../parts.jsx";
import { NAVY, SoonChips } from "./ui.jsx";
import { Perks, PhotoHero, ghostBtn, primaryBtn } from "@/components/site/SiteKit.jsx";

const PROMISES = [
  { t: "Taux affichés d'avance", d: "Le montant exact reçu et les frais sont visibles avant de payer. Aucune surprise." },
  { t: "Suivez votre transfert", d: "Des mises à jour du début à la fin, par mobile money, entre la Zambie et la RD Congo." },
  { t: "Sûr et sécurisé", d: "Vos informations restent confidentielles et vos fonds sont protégés jusqu'au contrôle." },
];

/** Page d'accueil H-Money : ouverture photo avec le taux et les deux actions, raccourcis, trois promesses, contacts récents. */
export default function Landing({ onStart, recent = [], onContact, dueCount = 0, compact = false, home = false }) {
  // home = intégration sur la page d'accueil (AppHome) : mêmes blocs, mais deux actions claires et pas de raccourcis (la page H-Money reste inchangée)
  const [rate, setRate] = useState(null);
  useEffect(() => { api.money.change(1, "USD", "ZMW").then((r) => setRate(r.rate)).catch(() => setRate(null)); }, []);
  const tiles = [["send", "Envoyer", Send], ["request", "Demander", HandCoins], ["invoice", "Facture", FileText], ["change", "Échanger", Repeat2], ...(compact ? [] : [["history", "Historique", History]])];
  return (
    <div>
      {dueCount > 0 && <button onClick={() => onStart("invoice", "pay")} className="mb-6 flex w-full items-center justify-between gap-3 rounded-2xl bg-amber-500/10 px-5 py-3.5 text-left text-sm font-medium text-amber-800 dark:text-amber-300">Vous avez {dueCount} facture{dueCount > 1 ? "s" : ""} à régler : voir et payer<ChevronRight size={16} aria-hidden="true" className="shrink-0" /></button>}

      <PhotoHero photo="money" kicker="H-Money" Icon={Banknote} title="Envoyez de l'argent, frais affichés d'avance." lead="Entre la Zambie et la RD Congo, par mobile money. Vous voyez le montant reçu avant de payer." className="!mb-8" dock={(
        <div className="grid items-center gap-5 rounded-3xl bg-surface p-5 shadow-[0_30px_60px_-30px_rgba(17,27,39,0.45)] ring-1 ring-line sm:grid-cols-[1fr_auto] sm:p-6">
          <div>
            <h2 className="text-sm font-medium text-ink-soft">Taux de change</h2>
            <p className="mt-1 flex items-center gap-3 font-display text-2xl tabular-nums tracking-[-0.01em] text-ink sm:text-3xl"><ArrowLeftRight size={20} aria-hidden="true" className="text-coffee" />{rate ? `1 USD = ${rate.toLocaleString("fr-FR", { maximumFractionDigits: 2 })} ZMW` : "1 USD = …"}</p>
            <div className="mt-2"><SoonChips /></div>
          </div>
          <div className="flex flex-wrap gap-3">
            <button onClick={() => onStart("send")} className={primaryBtn}><Send size={16} aria-hidden="true" />{home ? "Envoyer" : "Envoyer de l'argent"}</button>
            <button onClick={() => onStart(home ? "invoice" : "request")} className={ghostBtn}>{home ? <FileText size={16} aria-hidden="true" /> : <HandCoins size={16} aria-hidden="true" />}{home ? "Facture" : "Demander"}</button>
          </div>
        </div>
      )} />

      {!home && <div className={`mb-10 grid gap-3 ${compact ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-5"}`}>
        {tiles.map(([k, l, Ic]) => (
          <button key={k} onClick={() => onStart(k)} className="group flex items-center gap-3 rounded-2xl bg-surface p-3.5 text-left ring-1 ring-line transition-shadow hover:shadow-[0_24px_48px_-32px_rgba(17,27,39,0.5)]">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-latte-soft text-coffee transition-colors group-hover:bg-ink group-hover:text-cream"><Ic size={18} strokeWidth={1.75} aria-hidden="true" /></span>
            <span className="min-w-0 text-sm font-semibold text-ink">{l}{k === "change" && <span className="block text-[11px] font-medium text-ink-faint">Bientôt</span>}</span>
          </button>
        ))}
      </div>}

      <Perks items={PROMISES} icons={[ArrowLeftRight, Route, ShieldCheck]} label="H-Money" />
      {!compact && recent.length > 0 && (
        <div className="mt-10">
          <div className="flex items-center justify-between mb-2"><h2 className="font-display text-2xl text-ink">Contacts récents</h2><button onClick={() => onStart("history")} className="font-bold text-sm" style={{ color: NAVY }}>Tout voir</button></div>
          <ul>{recent.map((c) => (
            <li key={c.key}><button onClick={() => onContact(c)} className="w-full flex items-center gap-4 py-3 text-left">
              <span className="relative w-14 h-14 rounded-full bg-latte-soft flex items-center justify-center font-bold text-ink">{c.initials}<span className="absolute -bottom-0.5 -right-0.5 rounded-md bg-ink px-1 text-[10px] font-semibold text-cream">{FLAG[c.to]}</span></span>
              <span className="flex-1 text-ink">{c.name}</span><ChevronRight size={18} className="text-ink-soft" />
            </button></li>))}
          </ul>
        </div>
      )}
    </div>
  );
}
