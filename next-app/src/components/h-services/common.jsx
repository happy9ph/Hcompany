"use client";
// Logique et sections communes aux quatre pages H refondues. Reprend À L'IDENTIQUE la logique de
// src/port/pages/HServicePage.jsx (état ouvert / bientôt, CTA, panneau de demande, partenaire, services voisins),
// sans modifier ce fichier : les cinq autres pages /h/* continuent d'utiliser le gabarit du port.
import { useCallback, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { Link } from "@/port/router.jsx";
import ServicePhoto from "@/port/components/art/ServicePhoto.jsx";
import { H_SERVICE_THEME } from "@/port/components/art/ServiceArt.jsx";
import ServiceRequestPanel from "@/port/components/services/ServiceRequestPanel.jsx";
import { DEFAULT_SOON, KEY_BY_SLUG, SERVICE_ORDER, getServicePage, servicePath } from "@/port/data/hServicePages.js";
import { useServiceCatalog, resolveServices } from "@/port/hooks/useServiceCatalog.js";
import { findPartnerBySlug } from "@/port/data/partners.js";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { SERVICE_UI } from "@/port/i18n/servicePageUi.js";
import { FaqList, Kicker, H2, GOLD, rd } from "@/components/redesign/shared.jsx";

const PARTNER_SLUG = { lukondo: "lukondo", confismila: "confismila", hlearning: "h-learning" };

/** Données et état d'une page H : mêmes règles que HServicePage (port). */
export function useHService(slug) {
  const { lang } = useLanguage();
  const ui = SERVICE_UI[lang] || SERVICE_UI.fr;
  const [panelOpen, setPanelOpen] = useState(false);
  const closePanel = useCallback(() => setPanelOpen(false), []);
  const catalogState = useServiceCatalog();
  const key = KEY_BY_SLUG[slug];
  const page = key ? getServicePage(key, lang) : null;
  usePageMeta(page ? { title: page.name, description: page.tagline } : null);
  if (!page) return null;
  const theme = H_SERVICE_THEME[key];
  const resolved = resolveServices(catalogState).list.find((x) => x.key === key);
  const soon = page.live ? false : resolved ? resolved.disabled : DEFAULT_SOON.includes(key);
  const related = SERVICE_ORDER.filter((k) => k !== key).slice(0, 3);
  const partnerSlug = page.partner ? PARTNER_SLUG[page.partner] : null;
  const faq = (page.faq || []).map((f) => ({ q: f.q, a: f.a }));
  const openPanel = () => setPanelOpen(true);
  return { lang, ui, key, page, theme, soon, related, partnerSlug, faq, panelOpen, openPanel, closePanel };
}

export const scrollToPreview = () => document.getElementById("apercu")?.scrollIntoView({ behavior: "smooth", block: "start" });

/** CTA principal : lien vers la page d'accueil du service si elle existe, sinon ouverture du panneau (comme le port). */
export function PrimaryCta({ page, onOpen, className, iconSize = 16 }) {
  if (page.ctaTo) return <Link to={page.ctaTo} className={className}>{page.cta}<ArrowRight size={iconSize} aria-hidden="true" /></Link>;
  return <button type="button" onClick={onOpen} className={className}>{page.cta}<ArrowRight size={iconSize} aria-hidden="true" /></button>;
}

/** CTA secondaire : lien si `secondaryTo`, sinon défilement vers l'aperçu (comme le port). */
export function SecondaryCta({ page, className }) {
  if (page.secondaryTo) return <Link to={page.secondaryTo} className={className}>{page.secondaryCta}<ArrowRight size={16} aria-hidden="true" /></Link>;
  return <button type="button" onClick={scrollToPreview} className={className}>{page.secondaryCta}<ChevronDown size={16} aria-hidden="true" /></button>;
}

/** Pastille « Disponible / Bientôt ». */
export function StatusPill({ soon, ui, dark = true }) {
  const on = dark ? "bg-cream-fixed text-ink-fixed" : "bg-ink text-cream";
  const off = dark ? "bg-cream-fixed/15 text-cream-fixed" : "bg-latte-soft text-coffee-dark";
  return <span className={`rounded-full px-3 py-1 text-xs font-semibold ${soon ? off : on}`}>{soon ? ui.soon : ui.available}</span>;
}

/** Bandeau partenaire du réseau (même destination que le port). */
export function PartnerBand({ h, className = "" }) {
  if (!h.partnerSlug) return null;
  return (
    <section id="partenaire" className={`${rd.anchor} px-5 sm:px-6 ${className}`}>
      <div className={`${rd.reveal} mx-auto flex max-w-content flex-col gap-6 rounded-3xl p-7 sm:p-10 text-cream-fixed md:flex-row md:items-center md:justify-between`} style={{ background: `linear-gradient(135deg, ${h.theme.from}, ${h.theme.to})` }}>
        <div>
          <p className="text-sm font-semibold" style={{ color: h.theme.accent }}>{h.ui.partnerLabel}</p>
          <p className="mt-2 font-display italic text-3xl sm:text-4xl">{findPartnerBySlug(h.partnerSlug)?.name || h.page.name}</p>
        </div>
        <Link to={`/partenaires/${h.partnerSlug}`} className="inline-flex w-fit items-center gap-2 rounded-full bg-cream-fixed px-6 py-3.5 text-sm font-semibold text-ink-fixed transition-opacity hover:opacity-90">
          {h.ui.partnerCta}<ArrowUpRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

/** Questions fréquentes. */
export function FaqSection({ h, className = "bg-surface" }) {
  if (!h.faq.length) return null;
  return (
    <section id="faq" className={`${rd.anchor} ${className} px-5 sm:px-6 py-24 sm:py-32`}>
      <div className="mx-auto max-w-3xl">
        <div className={`${rd.reveal} text-center`}>
          <Kicker>{h.ui.faqEyebrow}</Kicker>
          <h2 className={`${H2} mt-5 italic text-ink`}>{h.ui.faqHeading}</h2>
        </div>
        <div className="mt-14"><FaqList items={h.faq} /></div>
      </div>
    </section>
  );
}

/** Appel final aux couleurs du service. */
export function Closing({ h }) {
  return (
    <section id="rejoindre" className={`${rd.anchor} bg-ink-fixed px-5 sm:px-6 py-28 sm:py-36 text-center text-cream-fixed`}>
      <div className="mx-auto max-w-4xl">
        <span aria-hidden="true" className="mx-auto mb-8 block h-1.5 w-16 rounded-full" style={{ background: h.theme.accent }} />
        <h2 className="font-display leading-[1.0] tracking-[-0.02em]" style={{ fontSize: "clamp(2.6rem, 1.3rem + 5vw, 6rem)" }}>{h.page.closingTitle}</h2>
        <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-cream-fixed/75">{h.page.closingText}</p>
        <PrimaryCta page={h.page} onOpen={h.openPanel} className="mt-10 inline-flex items-center gap-2 rounded-full bg-cream-fixed px-8 py-4 text-base font-medium text-ink-fixed transition-opacity hover:opacity-90" />
      </div>
    </section>
  );
}

/** « À explorer aussi » : les trois mêmes services voisins que le port, en mosaïque illustrée. */
export function Related({ h }) {
  return (
    <section id="autres" className="bg-surface px-5 sm:px-6 py-24 sm:py-28">
      <div className="mx-auto max-w-content">
        <h2 className={`${rd.reveal} font-display text-3xl sm:text-4xl text-ink`}>{h.ui.exploreMore}</h2>
        <ul className="mt-10 grid gap-4 sm:grid-cols-3">
          {h.related.map((k) => {
            const p = getServicePage(k, h.lang);
            const th = H_SERVICE_THEME[k];
            return (
              <li key={k} className={rd.reveal}>
                <Link to={servicePath(k)} className="group relative flex h-72 flex-col justify-end overflow-hidden rounded-3xl bg-ink-fixed p-6 text-cream-fixed" style={{ background: th.to }}>
                  <ServicePhoto name={k} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105" />
                  <span aria-hidden="true" className={`${rd.shade} absolute inset-0`} />
                  <span className="relative font-display text-2xl">{p.name}</span>
                  <span className="relative mt-1 text-sm leading-snug text-cream-fixed/75">{p.tagline}</span>
                  <ArrowUpRight size={18} aria-hidden="true" className="absolute right-5 top-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" style={{ color: th.accent }} />
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/** Panneau de demande du port, inchangé. */
export function RequestPanel({ h }) {
  return <ServiceRequestPanel open={h.panelOpen} onClose={h.closePanel} serviceKey={h.key} name={h.page.name} description={h.page.lead} soon={h.soon} />;
}

export { GOLD };
