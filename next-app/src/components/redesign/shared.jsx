"use client";
// Briques communes aux pages refondues (décembre 2026). Même grammaire visuelle que /infos v2 : grande typographie,
// sections blanc / crème / noir, un seul accent doré sur fond sombre. Aucun texte ni donnée nouveaux : tout vient du port.
import { Plus } from "lucide-react";
import s from "./redesign.module.css";

export const GOLD = "#E4B968"; // accent doré déjà utilisé par le site sur fond sombre
export const pad = (n) => String(n).padStart(2, "0");
export const DISPLAY_XL = { fontSize: "clamp(2.9rem, 1.2rem + 6.4vw, 7.25rem)", lineHeight: 1.0, letterSpacing: "-0.02em", fontWeight: 420 };
export const DISPLAY_L = { fontSize: "clamp(2.4rem, 1.3rem + 4.6vw, 5.6rem)", lineHeight: 1.03, letterSpacing: "-0.015em" };
export const H2 = "font-display text-[2.4rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em]";

/** Sur-titre de section. */
export function Kicker({ children, dark = false, color, className = "" }) {
  return (
    <p className={`text-base sm:text-lg font-semibold ${dark ? "text-[#E4B968]" : "text-coffee"} ${className}`} style={color ? { color } : undefined}>
      {children}
    </p>
  );
}

/** FAQ en accordéon natif, identique dans sa forme à celle de /infos v2. items : [{ q, a }]. */
export function FaqList({ items, dark = false }) {
  return (
    <div className={`border-t ${dark ? "border-cream-fixed/15" : "border-line"}`}>
      {items.map((item, i) => (
        <details key={item.q} className={`${s.faq} border-b ${dark ? "border-cream-fixed/15" : "border-line"}`} open={i === 0}>
          <summary className={`flex cursor-pointer items-start justify-between gap-6 py-6 text-lg sm:text-xl font-semibold ${dark ? "text-cream-fixed" : "text-ink"}`}>
            {item.q}
            <span className={`${s.sign} mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${dark ? "bg-cream-fixed/10 text-cream-fixed" : "bg-latte-soft text-coffee-dark"}`} aria-hidden="true"><Plus size={15} /></span>
          </summary>
          <p className={`-mt-1 pb-6 pr-10 leading-relaxed ${dark ? "text-cream-fixed/70" : "text-ink-soft"}`}>{item.a}</p>
        </details>
      ))}
    </div>
  );
}

export { s as rd };
