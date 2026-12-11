"use client";
// Pages de service /h/:slug (et /fr/h/…, /en/h/…), refonte v4 de décembre 2026 : même langage visuel que /infos v4
// (bleu ardoise clair, titres serif, cartes sobres à icône, apparitions au défilement, barre flottante).
// Un seul gabarit pour les neuf services ; seul l'aperçu change selon le service (itinéraires, suivi, offres, cours…).
// Isolation : le port (src/port) n'est pas modifié. On réutilise SANS LES MODIFIER ses données (hServicePages.js),
// le panneau de demande, le pied de page et les contextes. Aucun chiffre, prix ni photo nouveaux.
import { Suspense, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Banknote, Bus, ChevronRight, GraduationCap, Home, Languages, LayoutGrid, MessageCircle, Mountain, Package, Plus, ShoppingBag, UtensilsCrossed } from "lucide-react";
import { Link, Navigate, useParams } from "@/port/router.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import ServiceRequestPanel from "@/port/components/services/ServiceRequestPanel.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import { iconFor } from "@/port/data/serviceIcons.js";
import { DEFAULT_SOON, KEY_BY_SLUG, SERVICE_ORDER, getServicePage, servicePath } from "@/port/data/hServicePages.js";
import { useServiceCatalog, resolveServices } from "@/port/hooks/useServiceCatalog.js";
import HNav from "./HNav.jsx";
import { HeroPreview, Showcase, hasShowcase } from "./HShowcases.jsx";
import { H_COPY, PARTNERS } from "./copy.js";
import x from "../infos/infos.module.css";
import h from "./h.module.css";
import { PHOTOS, SERVICE_PHOTO } from "../afrique-photos.js";

// Pictogrammes sobres des services (mêmes que les cartes de /infos).
export const SERVICE_ICONS = {
  h_transport_bus: Bus, h_transport_colis: Package, h_logement: Home, h_restaurant: UtensilsCrossed,
  h_tourisme: Mountain, h_learning: GraduationCap, h_money: Banknote, h_translate: Languages, h_shopping: ShoppingBag,
};
const pad = (n) => String(n).padStart(2, "0");

function Kicker({ children, className = "" }) {
  return <p className={className}><span className="inline-flex items-center gap-2 rounded-full bg-latte-soft px-3.5 py-1.5 text-sm font-semibold text-coffee-dark"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span></p>;
}

// Action principale : lien vers l'application du service (réservation, catalogue…) ou panneau de demande.
function Primary({ page, onOpen, className, children }) {
  if (page.ctaTo) return <Link to={page.ctaTo} className={className}>{children}</Link>;
  return <button type="button" onClick={onOpen} className={className}>{children}</button>;
}

// Apparition au défilement (même mécanique que /infos v4) : data-in posé quand le haut de l'élément passe sous 92 %
// de l'écran. Attribut plutôt que classe, car React réécrit className.
function useReveal(root, deps) {
  useEffect(() => {
    if (!root.current) return undefined;
    let frame = 0;
    const check = () => {
      frame = 0;
      const limit = window.innerHeight * 0.92;
      root.current?.querySelectorAll(`.${x.show}:not([data-in])`).forEach((el) => { if (el.getBoundingClientRect().top < limit) el.dataset.in = ""; });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    const mo = new MutationObserver(schedule);
    mo.observe(root.current, { childList: true, subtree: true });
    return () => { cancelAnimationFrame(frame); window.removeEventListener("scroll", schedule); window.removeEventListener("resize", schedule); mo.disconnect(); };
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
}

export default function HServiceView() {
  const { slug } = useParams();
  const { lang } = useLanguage();
  const { effective } = useTheme();
  const c = H_COPY[lang] || H_COPY.fr;
  const catalogState = useServiceCatalog();
  const [panelOpen, setPanelOpen] = useState(false);
  const root = useRef(null);

  const key = KEY_BY_SLUG[slug];
  const page = key ? getServicePage(key, lang) : null;
  usePageMeta(page ? { title: page.name, description: page.tagline } : null);
  useReveal(root, [key, lang]);

  // Arrivée par une ancre (#faq…) : on défile une fois la page montée.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (!id) return undefined;
    const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 120);
    return () => clearTimeout(timer);
  }, [key]);

  if (!page) return <Navigate to="/infos#explorer" replace />;

  const Icon = SERVICE_ICONS[key] || LayoutGrid;
  const resolved = resolveServices(catalogState).list.find((s) => s.key === key);
  const soon = page.live ? false : resolved ? resolved.disabled : DEFAULT_SOON.includes(key);
  const partner = page.partner ? PARTNERS[page.partner] : null;
  const related = SERVICE_ORDER.filter((k) => k !== key).slice(0, 4);
  const showcase = hasShowcase(page);
  const photo = PHOTOS[SERVICE_PHOTO[page.key]];
  const open = () => setPanelOpen(true);
  // Ouvre l'assistante du site (son lanceur flottant), quelle que soit sa version.
  const ask = () => {
    const launcher = [...document.querySelectorAll("button[aria-expanded][aria-label]")].find((b) => /assistant/i.test(b.getAttribute("aria-label")));
    if (launcher && launcher.getAttribute("aria-expanded") !== "true") launcher.click();
  };
  const navLinks = [
    ...(showcase ? [["apercu", c.nav.apercu]] : []),
    ["atouts", c.nav.atouts],
    ["etapes", c.nav.etapes],
    ...((page.faq || []).length ? [["faq", c.nav.faq]] : []),
  ];
  const words = page.tagline.split(" ");

  return (
    <div id="top" ref={root} className={`${effective === "dark" ? x.slateDark : x.slate} min-h-screen bg-cream text-ink`}>
      <HNav links={navLinks} cta={page.cta} ctaTo={page.ctaTo} onCta={open} menuLabel={c.menu} closeLabel={c.close} servicesLabel={c.allServices} />

      <main>
        {/* ── Ouverture : texte à gauche, aperçu concret du service à droite ── */}
        <section className="relative overflow-hidden px-5 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-36">
          {photo ? (
            <span aria-hidden="true" className={`${h.heroPhoto} pointer-events-none absolute inset-0`}>
              <img src={photo.src} alt="" width={photo.w} height={photo.h} fetchPriority="high" decoding="async" style={{ objectPosition: photo.pos }} />
            </span>
          ) : (
            <span aria-hidden="true" className={`${x.heroBg} pointer-events-none absolute inset-0`} />
          )}
          <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[38rem]`} />
          <div className="relative mx-auto grid max-w-content items-center gap-12 lg:grid-cols-[1.08fr_0.92fr] lg:gap-16">
            <div>
              <nav aria-label="Fil d'Ariane" className={`${x.fadeUp} flex items-center gap-1.5 text-sm text-ink-faint`}>
                <Link to="/infos" className="hover:text-ink">{c.home}</Link><ChevronRight size={14} aria-hidden="true" />
                <Link to="/infos#explorer" className="hover:text-ink">{c.services}</Link><ChevronRight size={14} aria-hidden="true" />
                <span aria-current="page" className="truncate text-ink-soft">{page.name}</span>
              </nav>
              <div className={`${x.fadeUp} mt-7 flex flex-wrap items-center gap-2.5`} style={{ "--d": "60ms" }}>
                <span className="inline-flex items-center gap-2 rounded-full bg-surface py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink ring-1 ring-line">
                  <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-cream"><Icon size={14} aria-hidden="true" /></span>{page.category}
                </span>
                <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${soon ? "bg-latte-soft text-coffee-dark" : "bg-[#E3F4EA] text-[#1F6B43]"}`}>
                  <span aria-hidden="true" className={`relative h-1.5 w-1.5 rounded-full bg-current ${soon ? "" : x.pulse}`} />{soon ? c.soon : c.available}
                </span>
              </div>
              <h1 className="mt-7">
                <span className={`${x.fadeUp} block text-lg font-semibold tracking-tight text-coffee sm:text-xl`} style={{ "--d": "100ms" }}>{page.name}</span>
                <span className="mt-3 block font-display text-ink" style={{ fontSize: "clamp(2.5rem, 1.5rem + 3.6vw, 4.9rem)", lineHeight: 1.02, letterSpacing: "-0.025em" }}>
                  {words.map((w, i) => <span key={i}><span className={x.word} style={{ "--i": i }}>{w}</span>{i < words.length - 1 ? " " : ""}</span>)}
                </span>
              </h1>
              <p className={`${x.fadeUp} mt-7 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl`} style={{ "--d": "320ms" }}>{page.lead}</p>
              <div className={`${x.fadeUp} mt-9 flex flex-col gap-3 sm:flex-row`} style={{ "--d": "420ms" }}>
                <Primary page={page} onOpen={open} className="group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-base font-medium text-cream shadow-[0_18px_40px_-18px_rgba(17,27,39,0.7)] transition-colors hover:bg-coffee-dark">
                  {page.cta}<ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </Primary>
                {page.secondaryTo || page.secondaryCtaTo ? (
                  <Link to={page.secondaryTo || page.secondaryCtaTo} className="inline-flex items-center justify-center gap-2 rounded-full bg-surface px-7 py-4 text-base font-medium text-ink ring-1 ring-line transition-colors hover:ring-coffee/40">
                    {page.secondaryCta}<ArrowUpRight size={17} aria-hidden="true" />
                  </Link>
                ) : (
                  <a href={showcase ? "#apercu" : "#atouts"} className="inline-flex items-center justify-center gap-2 rounded-full bg-surface px-7 py-4 text-base font-medium text-ink ring-1 ring-line transition-colors hover:ring-coffee/40">{page.secondaryCta}</a>
                )}
              </div>
            </div>

            <div className={`${x.phoneIn} relative`}>
              <span aria-hidden="true" className="absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--sl-glow),transparent)]" />
              <div className={x.float}><HeroPreview page={page} c={c} lang={lang} Icon={Icon} /></div>
            </div>
          </div>

          {/* Repères : les trois faits déjà publiés pour ce service. */}
          <dl className={`${x.fadeUp} relative mx-auto mt-16 grid max-w-content gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:mt-20 sm:grid-cols-3`} style={{ "--d": "600ms" }}>
            {(page.facts || []).map((f) => (
              <div key={f.l} className="flex flex-col-reverse bg-surface px-6 py-6 sm:px-8">
                <dt className="mt-1 text-sm text-ink-soft">{f.l}</dt>
                <dd className="font-display text-2xl text-ink sm:text-[1.7rem]">{f.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        {showcase && <Showcase page={page} c={c} lang={lang} Kicker={Kicker} />}

        {/* ── Atouts : titre fixe à gauche, quatre cartes à droite ── */}
        <section id="atouts" className={`${h.anchor} bg-cream px-5 py-24 sm:px-6 sm:py-36`}>
          <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <Kicker className={x.show}>{c.highlightsKicker}</Kicker>
              <h2 className={`${x.show} mt-5 font-display text-[2.4rem] leading-[1.04] tracking-[-0.02em] text-ink sm:text-6xl`} style={{ "--d": "80ms" }}>{page.highlightsTitle}</h2>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {(page.highlights || []).map((it, i) => {
                const I = iconFor(it.icon);
                return (
                  <li key={it.title} style={{ "--d": `${(i % 2) * 90}ms` }} className={x.show}>
                    <div className={`${x.lift} group flex h-full flex-col rounded-3xl bg-surface p-7 ring-1 ring-line sm:p-8`}>
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-latte-soft text-coffee transition-colors duration-300 group-hover:bg-ink group-hover:text-cream"><I size={22} strokeWidth={1.75} aria-hidden="true" /></span>
                      <h3 className="mt-8 text-xl font-semibold tracking-tight text-ink">{it.title}</h3>
                      <p className="mt-2 leading-relaxed text-ink-soft">{it.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── Fonctionnement : quatre étapes ── */}
        <section id="etapes" className={`${h.anchor} bg-surface px-5 py-24 sm:px-6 sm:py-36`}>
          <div className="mx-auto max-w-content">
            <div className="mx-auto max-w-3xl text-center">
              <Kicker className={x.show}>{c.stepsKicker}</Kicker>
              <h2 className={`${x.show} mt-5 font-display text-[2.4rem] leading-[1.04] tracking-[-0.02em] text-ink sm:text-6xl`} style={{ "--d": "80ms" }}>{page.stepsTitle}</h2>
            </div>
            <ol className="mt-16 grid gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:mt-20 md:grid-cols-2 lg:grid-cols-4">
              {(page.steps || []).map((st, i) => (
                <li key={st.title} style={{ "--d": `${i * 90}ms` }} className={`${x.show} ${h.stepCard} relative bg-surface p-8 sm:p-10`}>
                  <span aria-hidden="true" className={`${h.stepBar} absolute inset-x-0 top-0 h-[3px] bg-coffee`} />
                  <span className="text-sm font-semibold tabular-nums text-coffee">{c.step} {pad(i + 1)}</span>
                  <h3 className="mt-6 text-xl font-semibold tracking-tight text-ink">{st.title}</h3>
                  <p className="mt-3 text-[0.95rem] leading-relaxed text-ink-soft">{st.text}</p>
                </li>
              ))}
            </ol>
            {partner && (
              <div className={`${x.show} mt-6 grid gap-6 rounded-3xl bg-ink p-7 text-cream sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center`}>
                <div>
                  <p className="text-sm font-semibold text-(--sl-accent-dark)">{c.partnerKicker}</p>
                  <p className="mt-2 font-display text-3xl leading-tight sm:text-4xl">{partner.name}</p>
                  <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-70 sm:text-base">{c.partnerText}</p>
                </div>
                <Link to={partner.to} className="inline-flex items-center justify-center gap-2 rounded-full bg-cream px-7 py-4 text-sm font-semibold text-ink transition-opacity hover:opacity-90">{c.partnerCta}<ArrowUpRight size={16} aria-hidden="true" /></Link>
              </div>
            )}
          </div>
        </section>

        {/* ── Questions : titre + aide à gauche, accordéon à droite ── */}
        {(page.faq || []).length > 0 && (
          <section id="faq" className={`${h.anchor} bg-cream px-5 py-24 sm:px-6 sm:py-36`}>
            <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
              <div className="lg:sticky lg:top-32 lg:self-start">
                <Kicker className={x.show}>{c.faqKicker}</Kicker>
                <h2 className={`${x.show} mt-5 font-display text-[2.4rem] leading-[1.04] tracking-[-0.02em] text-ink sm:text-6xl`} style={{ "--d": "80ms" }}>{c.faqHeading}</h2>
                <div className={`${x.show} mt-10 rounded-3xl bg-surface p-7 ring-1 ring-line`} style={{ "--d": "160ms" }}>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-latte-soft text-coffee"><MessageCircle size={18} aria-hidden="true" /></span>
                  <p className="mt-5 font-display text-2xl text-ink">{c.faqHelp}</p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{c.faqHelpText}</p>
                  <button type="button" onClick={ask} className="group mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark">
                    {c.faqHelpCta}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                  </button>
                </div>
              </div>
              <div className="space-y-3">
                {page.faq.map((f, i) => (
                  <details key={f.q} style={{ "--d": `${i * 70}ms` }} className={`${x.faq} ${x.show} group rounded-2xl bg-surface px-6 ring-1 ring-line transition-shadow open:shadow-[0_24px_50px_-34px_rgba(17,27,39,0.45)]`} open={i === 0}>
                    <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-base font-semibold text-ink sm:text-lg">
                      {f.q}
                      <span className={`${x.sign} flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-cream text-coffee-dark ring-1 ring-line group-open:bg-ink group-open:text-cream`} aria-hidden="true"><Plus size={15} /></span>
                    </summary>
                    <p className="pb-6 pr-12 leading-relaxed text-ink-soft">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Appel final + autres services ── */}
        <section id="rejoindre" className={`${h.anchor} border-t border-line bg-surface px-5 py-24 sm:px-6 sm:py-36`}>
          <div className="mx-auto max-w-content">
            <div className="relative mx-auto max-w-3xl text-center">
              <Kicker className={x.show}>{c.closingKicker}</Kicker>
              <h2 className={`${x.show} mt-6 font-display text-ink`} style={{ "--d": "80ms", fontSize: "clamp(2.5rem, 1.4rem + 4vw, 5rem)", lineHeight: 1.02, letterSpacing: "-0.025em" }}>{page.closingTitle}</h2>
              <p className={`${x.show} mx-auto mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl`} style={{ "--d": "140ms" }}>{page.closingText}</p>
              <div className={`${x.show} mt-10 flex justify-center`} style={{ "--d": "200ms" }}>
                <Primary page={page} onOpen={open} className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-base font-medium text-cream transition-colors hover:bg-coffee-dark sm:w-auto">
                  {page.cta}<ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                </Primary>
              </div>
            </div>

            <div className="mt-24 sm:mt-32">
              <div className={`${x.show} flex flex-wrap items-end justify-between gap-4`}>
                <div>
                  <h2 className="font-display text-3xl text-ink sm:text-4xl">{c.related}</h2>
                  <p className="mt-2 text-ink-soft">{c.relatedLead}</p>
                </div>
                <Link to="/infos#explorer" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-coffee">{c.allServices}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
              </div>
              <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {related.map((k, i) => {
                  const p = getServicePage(k, lang);
                  const RI = SERVICE_ICONS[k] || LayoutGrid;
                  return (
                    <li key={k} style={{ "--d": `${i * 80}ms` }} className={x.show}>
                      <Link to={servicePath(k)} className="group flex h-full flex-col rounded-3xl bg-cream p-6 ring-1 ring-line transition-all duration-300 hover:-translate-y-1 hover:ring-coffee/30 hover:shadow-[0_30px_60px_-36px_rgba(17,27,39,0.45)]">
                        <span className="flex items-start justify-between">
                          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-coffee ring-1 ring-line transition-colors group-hover:bg-ink group-hover:text-cream group-hover:ring-ink"><RI size={20} strokeWidth={1.75} aria-hidden="true" /></span>
                          <ArrowUpRight size={18} aria-hidden="true" className="text-ink-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                        </span>
                        <span className="mt-8 block text-lg font-semibold tracking-tight text-ink">{p.name}</span>
                        <span className="mt-1.5 block text-sm leading-relaxed text-ink-soft">{p.tagline}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {/* Panneau de demande : monté à l'ouverture seulement (il lit l'URL). */}
      {panelOpen && (
        <Suspense fallback={null}>
          <ServiceRequestPanel open onClose={() => setPanelOpen(false)} serviceKey={key} name={page.name} description={page.lead} soon={soon} />
        </Suspense>
      )}
    </div>
  );
}
