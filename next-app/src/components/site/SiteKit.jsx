"use client";
// Briques communes des pages d'application, dans le langage visuel de /infos v4 : ouverture avec grande photo africaine,
// accès réservé, bandeau d'appel, titre de section et rangée d'atouts. Aucune donnée ici : les pages passent leurs textes.
import { ArrowRight, Lock } from "lucide-react";
import { Link, useLocation } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { PHOTOS } from "../afrique-photos.js";
import s from "../infos/infos.module.css";

export const primaryBtn = "group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark";
export const ghostBtn = "inline-flex items-center justify-center gap-2 rounded-full bg-surface px-6 py-3.5 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:ring-coffee-light";
export const lightBtn = "group inline-flex items-center justify-center gap-2 rounded-full bg-cream-fixed px-6 py-3.5 text-sm font-medium text-ink-fixed transition-colors hover:bg-white";
export const glassBtn = "inline-flex items-center justify-center gap-2 rounded-full bg-white/10 px-6 py-3.5 text-sm font-medium text-cream-fixed ring-1 ring-white/30 backdrop-blur transition-colors hover:bg-white/20";

export function Kicker({ children, className = "" }) {
  return <p className={className}><span className="inline-flex items-center gap-2 rounded-full bg-latte-soft px-3.5 py-1.5 text-sm font-semibold text-coffee-dark"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span></p>;
}

/** Photo décorative du registre (alt vide : le texte voisin porte le sens). */
export function Photo({ name, className = "", pos, eager = false }) {
  const p = PHOTOS[name];
  return <img src={p.src} alt="" width={p.w} height={p.h} decoding="async" {...(eager ? { fetchPriority: "high" } : { loading: "lazy" })} style={{ objectPosition: pos || p.pos }} className={`object-cover ${className}`} />;
}

/**
 * Ouverture d'un service : grande photo arrondie, texte clair à gauche. `dock` (formulaire de recherche) chevauche le bas
 * de la photo ; `children` = boutons ; `note` = repères chiffrés venant de l'API.
 */
export function PhotoHero({ photo, pos, kicker, Icon, title, lead, children, dock, note, compact = false, className = "" }) {
  return (
    <section className={`mb-12 ${className}`}>
      <div className={`relative isolate flex flex-col justify-end overflow-hidden rounded-[2rem] bg-ink-fixed text-cream-fixed ${compact ? "min-h-[17rem] sm:min-h-[19rem]" : "min-h-[26rem] sm:min-h-[30rem]"}`}>
        <Photo name={photo} pos={pos} eager className="absolute inset-0 -z-20 h-full w-full" />
        <span aria-hidden="true" className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(var(--scrim)/0.94)_0%,rgb(var(--scrim)/0.62)_45%,rgb(var(--scrim)/0.18)_100%)] sm:bg-[linear-gradient(90deg,rgb(var(--scrim)/0.92)_0%,rgb(var(--scrim)/0.72)_42%,rgb(var(--scrim)/0.12)_85%)]" />
        <div className={`px-6 pt-20 sm:px-12 sm:pt-14 ${dock ? "pb-20 sm:pb-24" : "pb-8 sm:pb-12"}`}>
          {kicker && (
            <p className={`${s.fadeUp} mb-5`}>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/12 px-3.5 py-1.5 text-sm font-semibold text-cream-fixed ring-1 ring-white/20 backdrop-blur-md">{Icon && <Icon size={15} aria-hidden="true" />}{kicker}</span>
            </p>
          )}
          <h1 className={`${s.fadeUp} max-w-2xl text-balance font-display leading-[1.04] tracking-[-0.02em]`} style={{ "--d": "80ms", fontSize: compact ? "clamp(2rem, 1.4rem + 2.2vw, 3.2rem)" : "clamp(2.4rem, 1.5rem + 3.2vw, 4.2rem)" }}>{title}</h1>
          {lead && <p className={`${s.fadeUp} mt-4 max-w-xl leading-relaxed text-cream-fixed/80 sm:text-lg`} style={{ "--d": "160ms" }}>{lead}</p>}
          {children && <div className={`${s.fadeUp} mt-7 flex flex-wrap gap-3`} style={{ "--d": "240ms" }}>{children}</div>}
          {note && <p className="mt-6 text-sm text-cream-fixed/65">{note}</p>}
        </div>
      </div>
      {dock && <div className={`${s.fadeUp} relative z-10 -mt-12 px-3 text-ink sm:-mt-14 sm:px-10 [&>form]:shadow-[0_30px_60px_-30px_rgb(var(--scrim)/0.45)]`} style={{ "--d": "260ms" }}>{dock}</div>}
    </section>
  );
}

const GATE = {
  fr: { title: "Connectez-vous pour continuer", cta: "Se connecter", hint: "Un seul compte pour tous les services. Nouveau ici ? Il est créé à la première connexion." },
  en: { title: "Sign in to continue", cta: "Sign in", hint: "One account for every service. New here? It is created the first time you sign in." },
};
/** Accès réservé aux personnes connectées : photo du service + invitation. Un seul bouton, /connexion crée aussi le compte. */
export function SignInCard({ photo = "money", message, redirectTo, Icon = Lock }) {
  const { lang } = useLanguage();
  const g = GATE[lang] || GATE.fr;
  const loc = useLocation();
  return (
    <section className="grid overflow-hidden rounded-[2rem] bg-surface ring-1 ring-line md:grid-cols-[1.05fr_1fr]">
      <div className="flex flex-col items-start justify-center p-7 sm:p-12">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-latte-soft text-coffee"><Icon size={20} aria-hidden="true" /></span>
        <h1 className="mt-6 text-balance font-display text-3xl leading-tight tracking-[-0.015em] text-ink sm:text-4xl">{message || g.title}</h1>
        <p className="mt-3 leading-relaxed text-ink-soft">{g.hint}</p>
        <Link to="/connexion" state={{ redirectTo: redirectTo || loc.pathname + loc.search }} className={`${primaryBtn} mt-7`}>{g.cta}<ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
      </div>
      <div className="relative order-first h-44 md:order-last md:h-auto md:min-h-[24rem]"><Photo name={photo} eager className="absolute inset-0 h-full w-full" /></div>
    </section>
  );
}

/** Bandeau d'appel de fin de page (espace pro, vendre, devenir hôte) avec photo. */
export function CtaBand({ photo, title, text, to, cta, onClick, className = "" }) {
  const label = <>{cta}<ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></>;
  return (
    <section className={`grid overflow-hidden rounded-[2rem] bg-ink-fixed text-cream-fixed md:grid-cols-[1.3fr_1fr] ${className}`}>
      <div className="p-8 sm:p-12">
        <h2 className="text-balance font-display text-3xl leading-tight tracking-[-0.015em] sm:text-4xl">{title}</h2>
        <p className="mt-3 max-w-lg leading-relaxed text-cream-fixed/75">{text}</p>
        {to ? <Link to={to} className={`${lightBtn} mt-7`}>{label}</Link> : <button type="button" onClick={onClick} className={`${lightBtn} mt-7`}>{label}</button>}
      </div>
      <div className="relative min-h-[13rem]"><Photo name={photo} className="absolute inset-0 h-full w-full" /><span aria-hidden="true" className="absolute inset-0 bg-gradient-to-b from-ink-fixed via-ink-fixed/10 to-transparent md:bg-gradient-to-r" /></div>
    </section>
  );
}

/** Rangée d'atouts : [{ t, d }] + icônes. */
export function Perks({ items, icons, className = "", label }) {
  const cols = items.length === 3 ? "md:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-4";
  return (
    <section aria-label={label} className={`grid gap-4 ${cols} ${className}`}>
      {items.map((p, i) => { const I = icons[i % icons.length]; return (
        <div key={p.t} className="group rounded-3xl bg-surface p-6 ring-1 ring-line transition-shadow hover:shadow-[0_30px_60px_-36px_rgb(var(--scrim)/0.45)]">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-latte-soft text-coffee transition-colors group-hover:bg-ink group-hover:text-cream"><I size={20} strokeWidth={1.75} aria-hidden="true" /></span>
          <p className="mt-5 font-semibold tracking-tight text-ink">{p.t}</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{p.d}</p>
        </div>); })}
    </section>
  );
}

/** Nom du service dans sa barre : pictogramme + nom (nom masqué sur les petits écrans si la barre a une recherche). */
export function ServiceMark({ to, Icon, children, hideOnMobile = false }) {
  return (
    <Link to={to} className={`${hideOnMobile ? "hidden sm:inline-flex" : "inline-flex"} items-center gap-2.5 whitespace-nowrap pr-2 text-[0.95rem] font-semibold tracking-tight text-ink`}>
      <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink text-cream"><Icon size={15} aria-hidden="true" /></span>{children}
    </Link>
  );
}
