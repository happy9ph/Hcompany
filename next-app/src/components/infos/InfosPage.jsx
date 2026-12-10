"use client";
// Page /infos, version 3 (décembre 2026) — propre à /fr/infos, /en/infos et /infos (route historique).
// Direction : page produit claire en bleu ardoise. Titre serif, deux boutons, scène avec un téléphone (aperçu des
// services réels) et des repères flottants, bandeau partenaires, puis sections aérées et panneaux sombres arrondis.
// Isolation : ce composant et infos.module.css ne servent qu'à cette page. Il réutilise SANS LES MODIFIER l'en-tête,
// le pied de page, les données, les traductions et quelques composants du port (src/port). Aucune donnée nouvelle.
import { Suspense, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, LayoutDashboard, Mail, Compass, GraduationCap, Smartphone, Plus, Play } from "lucide-react";
import InfosNav from "./InfosNav.jsx";
import InfosHero from "./InfosHero.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import { Link } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import ServicePhoto from "@/port/components/art/ServicePhoto.jsx";
import { H_SERVICE_THEME } from "@/port/components/art/ServiceArt.jsx";
import ServiceRequestPanel from "@/port/components/services/ServiceRequestPanel.jsx";
import DemoPlayer from "@/port/components/sections/DemoPlayer.jsx";
import ContactModal from "@/port/components/sections/ContactModal.jsx";
import { servicePath, SERVICE_PAGES } from "@/port/data/hServicePages.js";
import { useServiceCatalog, resolveServices } from "@/port/hooks/useServiceCatalog.js";
import { PARTNER_META, getPartnerContent } from "@/port/data/partners.js";
import { INFOS_COPY } from "./copy.js";
import s from "./infos.module.css";

const LANGS = ["FR", "EN", "SW", "BEM"]; // langues déjà affichées par la section interprétation existante
const GOLD = "var(--sl-accent-dark)"; // accent bleu ardoise clair, lisible sur les panneaux sombres
// Dégradés des cartes partenaires, déclinés dans la palette bleu ardoise de la page.
const SLATE_GRADIENTS = [
  "linear-gradient(135deg, #2A4462, #111B27)",
  "linear-gradient(135deg, #4F7096, #22374F)",
  "linear-gradient(135deg, #3B5A7D, #1A2A3D)",
  "linear-gradient(135deg, #6886A8, #2A4462)",
];
const pad = (n) => String(n).padStart(2, "0");

/** Sur-titre de section : sobre, une seule couleur d'accent. */
function Kicker({ children, dark = false, className = "" }) {
  return <p className={className}><span className={`inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-sm font-semibold ${dark ? "bg-cream-fixed/10 text-(--sl-accent-dark) ring-1 ring-cream-fixed/15" : "bg-latte-soft text-coffee-dark"}`}><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span></p>;
}

export default function InfosPage() {
  const { lang, t } = useLanguage();
  const { effective } = useTheme();
  const c = INFOS_COPY[lang] || INFOS_COPY.fr;
  const { list } = resolveServices(useServiceCatalog());
  const partners = PARTNER_META.map((m) => ({ ...m, ...getPartnerContent(t, m) }));
  const [panel, setPanel] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  // Performance (réserve C-08 sur /infos) : le HTML statique ne contient que l'ouverture, comme les autres pages
  // du port. Le reste est rendu juste après l'hydratation, sans écran d'attente.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  // Apparition au défilement : un élément .show reçoit l'attribut data-in dès que son haut passe sous 92 % de
  // l'écran (ou s'il est déjà au-dessus : saut d'ancre, défilement rapide). Attribut plutôt que classe, car React
  // réécrit className à chaque rendu. Vérification groupée par image (requestAnimationFrame).
  const root = useRef(null);
  useEffect(() => {
    if (!ready || !root.current) return undefined;
    let frame = 0;
    const check = () => {
      frame = 0;
      const limit = window.innerHeight * 0.92;
      root.current?.querySelectorAll(`.${s.show}:not([data-in])`).forEach((el) => {
        if (el.getBoundingClientRect().top < limit) el.dataset.in = "";
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(check); };
    schedule();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    // Éléments montés plus tard (catalogue chargé, panneaux) : nouvelle vérification.
    const mo = new MutationObserver(schedule);
    mo.observe(root.current, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      mo.disconnect();
    };
  }, [ready]);

  // Arrivée par /infos#ancre : on défile une fois le contenu monté.
  useEffect(() => {
    const id = ready && window.location.hash.slice(1);
    if (!id) return undefined;
    const timer = setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: "start" }), 120);
    return () => clearTimeout(timer);
  }, [ready]);

  function labelsFor(item) {
    const tr = t(`exploreServices.catalog.${item.key}`);
    if (tr && typeof tr === "object") return { label: tr.label, description: tr.description };
    const cat = item.catalog || {};
    return {
      label: (lang === "fr" ? cat.label_fr : cat.label_en) || cat.label_fr || item.key,
      description: (lang === "fr" ? cat.description_fr : cat.description_en) || cat.description_fr || "",
    };
  }

  const facts = [
    { n: pad(list.length), label: c.facts.services },
    { n: pad(partners.length), label: c.facts.partners },
    { n: "02", label: c.facts.countries },
    { n: pad(LANGS.length), label: c.facts.languages },
  ];
  const stages = ["1", "2", "3"].map((k) => ({ tag: t(`about.stage${k}Tag`), text: t(`about.stage${k}`) }));
  const steps = ["1", "2", "3", "4"].map((k) => ({ title: t(`marketplace.step${k}Title`), text: t(`marketplace.step${k}Text`) }));
  const faq = t("faq.general");
  const faqItems = Array.isArray(faq) ? faq : [];
  const shortcuts = [
    { key: "dashboard", to: "/connexion", Icon: LayoutDashboard },
    { key: "explore", to: "#explorer", Icon: Compass },
    { key: "training", to: "/formations/bouquets?plan=equipe#equipe", Icon: GraduationCap },
    { key: "contact", modal: true, Icon: Mail },
  ];

  return (
    <div id="top" ref={root} className={`${effective === "dark" ? s.slateDark : s.slate} min-h-screen bg-cream text-ink`}>
      <InfosNav links={c.nav} cta={c.heroSecondary} menuLabel={c.toc} closeLabel={c.close} />
      <main>
        <InfosHero t={t} c={c} list={list} labelsFor={labelsFor} partners={partners} facts={facts} langs={LANGS} ready={ready} />

        {ready && (
          <>
            {/* ── 01 Vision : titre fixe à gauche, frise des trois étapes à droite ── */}
            <section id="about" className={`${s.anchor} bg-cream px-5 sm:px-6 py-28 sm:py-40`}>
              <div className="mx-auto grid max-w-content gap-14 lg:grid-cols-[0.95fr_1.05fr] lg:gap-20">
                <div className="lg:sticky lg:top-32 lg:self-start">
                  <Kicker className={s.show}>{t("about.eyebrow")}</Kicker>
                  <h2 className={`${s.show} mt-6 font-display text-ink`} style={{ "--d": "80ms", fontSize: "clamp(2.4rem, 1.4rem + 3.4vw, 4.6rem)", lineHeight: 1.04, letterSpacing: "-0.02em" }}>
                    {t("about.heading")}
                  </h2>
                  <p className={`${s.show} mt-6 text-lg text-ink-soft`} style={{ "--d": "160ms" }}>{c.visionKicker}</p>
                </div>
                <ol className="relative">
                  <span aria-hidden="true" className="absolute bottom-10 left-[1.375rem] top-10 w-px sm:left-7 bg-gradient-to-b from-coffee/50 via-line to-transparent" />
                  {stages.map((st, i) => (
                    <li key={st.tag} style={{ "--d": `${i * 110}ms` }} className={`${s.show} relative pb-6 pl-14 last:pb-0 sm:pb-8 sm:pl-20`}>
                      <span aria-hidden="true" className="absolute left-0 top-0 flex h-11 w-11 items-center justify-center rounded-xl bg-surface font-display text-lg sm:h-14 sm:w-14 sm:rounded-2xl sm:text-2xl text-coffee shadow-[0_14px_30px_-18px_rgba(17,27,39,0.45)] ring-1 ring-line">{pad(i + 1)}</span>
                      <div className={`${s.lift} rounded-3xl bg-surface p-6 sm:p-9 ring-1 ring-line`}>
                        <h3 className="text-xl font-semibold text-ink first-letter:uppercase">{st.tag}</h3>
                        <p className="mt-3 text-[1.05rem] leading-relaxed text-ink-soft">{st.text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* ── 02 Services : mosaïque illustrée ───────────────────────── */}
            <section id="explorer" className={`${s.anchor} bg-surface px-5 sm:px-6 py-28 sm:py-40`}>
              <div id="services" className="mx-auto max-w-content">
                <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
                  <div className={s.show}>
                    <Kicker>{c.servicesKicker}</Kicker>
                    <h2 className="mt-5 font-display text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.02em] text-ink">{t("exploreServices.heading")}</h2>
                  </div>
                  <div className={s.show} style={{ "--d": "120ms" }}>
                    <p className="text-lg sm:text-xl leading-relaxed text-ink-soft">{t("exploreServices.lead")}</p>
                    <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-latte-soft px-4 py-2 text-sm font-semibold text-coffee-dark"><span className="font-display text-base tabular-nums">{pad(list.length)}</span>{c.facts.services}</p>
                  </div>
                </div>

                <ul className="mt-16 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 auto-rows-[13.5rem] sm:auto-rows-[15rem] gap-3 sm:gap-4">
                  {list.map((item, i) => {
                    const { label, description } = labelsFor(item);
                    const hasPage = Boolean(SERVICE_PAGES[item.key]);
                    const big = i === 0;
                    const accent = H_SERVICE_THEME[item.key]?.accent || GOLD;
                    const body = (
                      <>
                        <ServicePhoto name={item.key} className="absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-105" />
                        <span aria-hidden="true" className={`${s.tileShade} absolute inset-0`} />
                        <span className="absolute left-4 right-4 top-4 flex items-center justify-between">
                          <span />
                          {item.disabled && <span className="whitespace-nowrap rounded-full bg-ink-fixed/60 px-2 py-0.5 sm:px-2.5 sm:py-1 text-[0.55rem] sm:text-[0.6rem] font-semibold uppercase tracking-wide sm:tracking-wider text-cream-fixed backdrop-blur">{c.soon}</span>}
                        </span>
                        <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5 text-left text-cream-fixed">
                          <span className={`block font-display leading-tight ${big ? "text-3xl sm:text-4xl" : "text-xl sm:text-2xl"}`}>{label}</span>
                          {big && <span className="mt-1.5 block max-w-md text-sm leading-snug text-cream-fixed/80">{description}</span>}
                          <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider" style={{ color: accent }}>
                            {c.open}<ArrowUpRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                          </span>
                        </span>
                      </>
                    );
                    const cls = "group relative block h-full w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-ink-fixed shadow-[0_20px_40px_-30px_rgba(17,27,39,0.6)] transition-[transform,box-shadow] duration-500 ease-out hover:-translate-y-1 hover:shadow-[0_34px_60px_-30px_rgba(17,27,39,0.7)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coffee";
                    return (
                      <li key={item.key} style={{ "--d": `${(i % 4) * 70}ms` }} className={`${s.show} ${big ? "col-span-2 row-span-2" : ""}`}>
                        {hasPage ? <Link to={servicePath(item.key)} className={cls} aria-label={label}>{body}</Link>
                          : <button type="button" onClick={() => setPanel({ key: item.key, name: label, description, soon: item.disabled })} className={cls}>{body}</button>}
                      </li>
                    );
                  })}
                </ul>

                <div className={`${s.show} mt-4 grid gap-6 rounded-3xl bg-cream p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center`}>
                  <div>
                    <p className="font-display text-2xl sm:text-3xl leading-tight text-ink">{c.partnerTitle}</p>
                    <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed text-ink-soft">{c.partnerBody}</p>
                  </div>
                  <Link to="#rejoindre" className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-semibold text-cream transition-colors hover:bg-coffee-dark">
                    {c.partnerCta}<ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>

            {/* ── 03 Parcours : fond sombre + démo ───────────────────────── */}
            <section id="marketplace" className={`${s.anchor} bg-surface px-3 sm:px-5`}>
              <div className={`${s.glowPanel} relative isolate mx-auto max-w-[96rem] overflow-hidden rounded-[2rem] sm:rounded-[3rem] px-5 sm:px-10 py-24 sm:py-36 text-cream-fixed`}>
                <span aria-hidden="true" className={`${s.drift} pointer-events-none absolute inset-x-0 -top-40 -z-10 mx-auto h-[30rem] w-[50rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgba(140,170,210,0.35),transparent)]`} />
              <div className="mx-auto max-w-content">
                <div className={`${s.show} mx-auto max-w-3xl text-center`}>
                  <Kicker dark>{t("marketplace.eyebrow")}</Kicker>
                  <h2 className="mt-5 font-display text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em]">{t("marketplace.heading")}</h2>
                  <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-cream-fixed/70">{t("marketplace.lead")}</p>
                </div>
                <div className={`${s.show} relative mx-auto mt-16 sm:mt-20 max-w-5xl`}>
                  <span aria-hidden="true" className="absolute -inset-x-10 -bottom-10 top-10 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,rgba(140,170,210,0.28),transparent)] blur-2xl" />
                  <div className="rounded-[1.75rem] bg-cream-fixed/[0.06] p-2 ring-1 ring-cream-fixed/15 sm:p-3">
                    <div className="flex items-center gap-1.5 px-3 pb-2.5 pt-1" aria-hidden="true">
                      <span className="h-2.5 w-2.5 rounded-full bg-cream-fixed/25" /><span className="h-2.5 w-2.5 rounded-full bg-cream-fixed/25" /><span className="h-2.5 w-2.5 rounded-full bg-cream-fixed/25" />
                      <span className="ml-3 hidden rounded-full bg-cream-fixed/10 px-3 py-1 text-xs text-cream-fixed/60 sm:inline">Rafiki · H-Company</span>
                    </div>
                    <DemoPlayer />
                  </div>
                </div>
                <ol className="relative mt-20 sm:mt-24 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                  <span aria-hidden="true" className="absolute left-6 right-6 top-6 hidden h-px bg-gradient-to-r from-(--sl-accent-dark)/60 via-cream-fixed/20 to-transparent lg:block" />
                  {steps.map((st, i) => (
                    <li key={st.title} style={{ "--d": `${i * 110}ms` }} className={`${s.show} relative`}>
                      <span className="relative flex h-12 w-12 items-center justify-center rounded-full bg-ink-fixed font-display text-xl ring-1 ring-cream-fixed/20 shadow-[0_0_0_6px_var(--color-ink-fixed)]" style={{ color: GOLD }}>{i + 1}</span>
                      <h3 className="mt-6 font-display text-xl">{st.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-cream-fixed/65">{st.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
              </div>
            </section>

            {/* ── 04 Métiers ─────────────────────────────────────────────── */}
            <section id="metiers" className={`${s.anchor} bg-surface px-5 sm:px-6 py-28 sm:py-40`}>
              <div className="mx-auto max-w-content">
                <div className={`${s.show} text-center`}>
                  <Kicker>{c.metiersKicker}</Kicker>
                  <h2 className="mt-5 font-display text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em] text-ink">{c.metiersHeading}</h2>
                </div>
                <div className="mt-16 sm:mt-20 grid gap-5 lg:grid-cols-2">
                  <article id="interpretation" className={`${s.anchor} ${s.show} group relative isolate flex min-h-[38rem] flex-col justify-end overflow-hidden rounded-3xl bg-ink-fixed p-7 sm:p-10 text-cream-fixed`}>
                    <img src="/images/interpretation.jpg" alt="" width={792} height={881} loading="lazy" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_25%] transition-transform duration-[1.2s] ease-out group-hover:scale-105" />
                    <span aria-hidden="true" className={`${s.tileShade} absolute inset-0 -z-10`} />
                    <ul className="mb-auto flex gap-1.5" aria-label="FR, EN, SW, BEM">
                      {LANGS.map((lg) => <li key={lg} className="rounded-full bg-cream-fixed/90 px-3 py-1 text-xs font-semibold text-ink-fixed">{lg}</li>)}
                    </ul>
                    <p className="text-sm font-semibold" style={{ color: GOLD }}>{t("interpretation.eyebrow")}</p>
                    <h3 className="mt-3 font-display italic text-4xl sm:text-5xl leading-[1.02]">{t("interpretation.heading")}</h3>
                    <p className="mt-4 max-w-lg leading-relaxed text-cream-fixed/80">{t("interpretation.lead")}</p>
                    <ul className="mt-5 space-y-2">
                      {["feature1", "feature2", "feature3"].map((k) => <li key={k} className="flex gap-2.5 text-sm text-cream-fixed/80"><Check size={16} aria-hidden="true" className="mt-0.5 shrink-0" style={{ color: GOLD }} />{t(`interpretation.${k}`)}</li>)}
                    </ul>
                    <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-3">
                      <Link to="#rejoindre" className="inline-flex items-center gap-2 rounded-full bg-cream-fixed px-6 py-3 text-sm font-semibold text-ink-fixed">{t("interpretation.cta")}<ArrowRight size={15} aria-hidden="true" /></Link>
                      <Link to="/interpretation" className="text-sm font-medium underline decoration-cream-fixed/40 underline-offset-4 hover:decoration-cream-fixed">{t("interpretation.detailCta")}</Link>
                    </div>
                  </article>

                  <article id="learning" className={`${s.anchor} ${s.show} flex flex-col rounded-3xl bg-cream p-7 sm:p-10 ring-1 ring-line`} style={{ "--d": "120ms" }}>
                    <p className="text-sm font-semibold text-coffee">{t("learning.label")}</p>
                    <h3 className="mt-3 font-display italic text-4xl sm:text-5xl leading-[1.02] text-ink">{t("learning.heading")}</h3>
                    <p className="mt-4 leading-relaxed text-ink-soft">{t("learning.lead")}</p>
                    <div className="mt-7 flex flex-wrap gap-3">
                      <Link to="/formations" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream hover:bg-coffee-dark">{t("learning.seeAll")}<Play size={13} aria-hidden="true" fill="currentColor" /></Link>
                      <Link to="/formations/inscription" className="inline-flex items-center rounded-full border border-ink/20 px-6 py-3 text-sm font-semibold text-ink hover:border-ink/50">{t("learning.register")}</Link>
                    </div>
                    <div className="mt-9 rounded-2xl bg-surface p-6 ring-1 ring-line">
                      <p className="text-sm font-semibold text-ink-faint">{t("learning.teamEyebrow")}</p>
                      <p className="mt-2 font-display text-2xl text-ink">{t("learning.teamHeading")}</p>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("learning.teamText")}</p>
                      <ul className="mt-4 flex flex-wrap gap-2">
                        {["teamTag1", "teamTag2", "teamTag3", "teamTag4"].map((k) => <li key={k} className="rounded-full bg-latte-soft px-3 py-1 text-xs font-medium text-coffee-dark">{t(`learning.${k}`)}</li>)}
                      </ul>
                      <Link to="/formations/bouquets?plan=equipe#equipe" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-coffee-dark hover:underline underline-offset-4">{t("learning.teamCta")}<ArrowUpRight size={15} aria-hidden="true" /></Link>
                    </div>
                    <Link to="/partenaires/u-study" className="group mt-auto flex items-center gap-4 pt-7">
                      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-cream"><Smartphone size={20} aria-hidden="true" /></span>
                      <span className="flex-1 font-medium text-ink">{c.ustudy}</span>
                      <ArrowUpRight size={18} aria-hidden="true" className="text-ink-soft transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </article>
                </div>
              </div>
            </section>

            {/* ── 05 Partenaires ─────────────────────────────────────────── */}
            <section id="partenaires" className={`${s.anchor} bg-cream px-5 sm:px-6 py-28 sm:py-40`}>
              <div className={`${s.show} mx-auto max-w-3xl text-center`}>
                <Kicker>{`${t("partners.label")} · ${partners.length} ${t("partners.activeMembers")}`}</Kicker>
                <h2 className="mt-5 font-display text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em] text-ink">{t("partners.heading")}</h2>
                <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-ink-soft">{t("partners.lead")}</p>
              </div>
              <div className="mx-auto max-w-content">
                <ul className="mt-16 sm:mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {partners.map((p, i) => (
                    <li key={p.slug} style={{ "--d": `${i * 90}ms` }} className={s.show}>
                      <Link to={`/partenaires/${p.slug}`} className={`${s.lift} group flex h-full flex-col overflow-hidden rounded-3xl bg-surface ring-1 ring-line`}>
                        <span className="relative flex h-44 items-end overflow-hidden p-6" style={{ background: SLATE_GRADIENTS[i % SLATE_GRADIENTS.length] }}>
                          <span aria-hidden="true" className="absolute -bottom-16 -right-10 h-44 w-44 rounded-full border border-cream-fixed/15 transition-transform duration-700 group-hover:scale-110" />
                          <span aria-hidden="true" className="absolute -bottom-8 -right-2 h-28 w-28 rounded-full border border-cream-fixed/20 transition-transform duration-700 group-hover:scale-125" />
                          <span className="font-display italic text-6xl leading-none text-cream-fixed/90">{p.initial}</span>
                          <ArrowUpRight size={18} aria-hidden="true" className="absolute right-5 top-5 text-cream-fixed/70 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                        </span>
                        <span className="flex flex-1 flex-col p-6">
                          <span className="font-display italic text-2xl text-ink">{p.name}</span>
                          <span className="mt-1 text-sm font-medium text-coffee">{p.role}</span>
                          <span className="mt-3 text-sm leading-relaxed text-ink-soft">{p.text}</span>
                          <span className="mt-auto pt-5 text-sm font-semibold text-ink group-hover:text-coffee-dark">{c.more}</span>
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </section>

            {/* ── 06 Questions : titre + carte contact à gauche, accordéon à droite ── */}
            <section id="faq" className={`${s.anchor} bg-surface px-5 sm:px-6 py-28 sm:py-40`}>
              <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
                <div className="lg:sticky lg:top-32 lg:self-start">
                  <Kicker className={s.show}>{t("faq.eyebrow")}</Kicker>
                  <h2 className={`${s.show} mt-5 font-display text-[2.6rem] sm:text-6xl leading-[1.02] tracking-[-0.02em] text-ink`} style={{ "--d": "80ms" }}>{t("faq.heading")}</h2>
                  <div className={`${s.show} mt-10 rounded-3xl bg-cream p-7 ring-1 ring-line`} style={{ "--d": "160ms" }}>
                    <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-surface text-coffee ring-1 ring-line"><Mail size={18} aria-hidden="true" /></span>
                    <p className="mt-5 font-display text-2xl text-ink">{t("connectWithUs.contact.label")}</p>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t("connectWithUs.contact.description")}</p>
                    <button type="button" onClick={() => setContactOpen(true)} className="group mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark">
                      {c.join.write}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                    </button>
                  </div>
                </div>
                <div className="space-y-3">
                  {faqItems.map((item, i) => (
                    <details key={item.q} style={{ "--d": `${i * 70}ms` }} className={`${s.faq} ${s.show} group rounded-2xl bg-cream px-6 ring-1 ring-line transition-colors open:bg-surface open:shadow-[0_24px_50px_-34px_rgba(17,27,39,0.45)]`} open={i === 0}>
                      <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-base sm:text-lg font-semibold text-ink">
                        {item.q}
                        <span className={`${s.sign} flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-coffee-dark ring-1 ring-line group-open:bg-ink group-open:text-cream`} aria-hidden="true"><Plus size={15} /></span>
                      </summary>
                      <p className="pb-6 pr-12 leading-relaxed text-ink-soft">{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>

            {/* ── 07 Rejoindre : appel final ─────────────────────────────── */}
            <section id="rejoindre" className={`${s.anchor} bg-surface px-3 sm:px-5 pb-3 sm:pb-5`}>
              <div className={`${s.glowPanel} relative isolate mx-auto max-w-[96rem] overflow-hidden rounded-[2rem] sm:rounded-[3rem] px-5 sm:px-10 py-24 sm:py-36 text-cream-fixed`}>
                <span aria-hidden="true" className={`${s.drift} pointer-events-none absolute inset-x-0 -top-40 -z-10 mx-auto h-[30rem] w-[50rem] max-w-none rounded-full bg-[radial-gradient(closest-side,rgba(140,170,210,0.35),transparent)]`} />
                <div className="mx-auto max-w-content">
                  <div className="mx-auto max-w-4xl text-center">
                    <Kicker dark>{c.join.kicker}</Kicker>
                    <h2 className="mt-5 font-display leading-[1.0] tracking-[-0.02em]" style={{ fontSize: "clamp(2.8rem, 1.3rem + 5.6vw, 6.75rem)" }}>{c.join.heading}</h2>
                    <p className="mx-auto mt-7 max-w-2xl text-lg sm:text-xl leading-relaxed text-cream-fixed/75">{c.join.lead}</p>
                    <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
                      <button type="button" onClick={() => setContactOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-cream-fixed px-8 py-4 text-base font-medium text-ink-fixed transition-opacity hover:opacity-90">
                        <Mail size={17} aria-hidden="true" />{c.join.write}
                      </button>
                      <Link to="/connexion" className="group inline-flex items-center gap-1.5 text-base font-medium hover:underline underline-offset-4" style={{ color: GOLD }}>
                        {c.join.dashboard}<ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                      </Link>
                    </div>
                  </div>
                  <ol className="mt-20 sm:mt-24 grid gap-10 md:grid-cols-3 md:gap-8">
                    {c.join.steps.map(([title, text], i) => (
                      <li key={title} style={{ "--d": `${i * 90}ms` }} className={`${s.show} rounded-3xl bg-cream-fixed/[0.05] p-6 ring-1 ring-cream-fixed/10`}>
                        <span className="font-display italic text-5xl leading-none" style={{ color: GOLD }}>{i + 1}</span>
                        <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                        <p className="mt-2 text-sm leading-relaxed text-cream-fixed/65">{text}</p>
                      </li>
                    ))}
                  </ol>
                  <p className="mx-auto mt-16 max-w-2xl text-center text-sm sm:text-base leading-relaxed text-cream-fixed/70">
                    <strong className="font-semibold text-cream-fixed">{c.join.projectTitle}</strong> {c.join.projectText}
                  </p>

                  <div id="contact" className={`${s.anchor} mt-16 border-t border-cream-fixed/15 pt-8`}>
                    <p className="text-sm font-semibold text-cream-fixed/60">{t("connectWithUs.heading")}</p>
                    <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                      {shortcuts.map(({ key, to, modal, Icon }) => {
                        const inner = (
                          <>
                            <Icon size={18} aria-hidden="true" className="shrink-0" style={{ color: GOLD }} />
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-semibold text-cream-fixed">{t(`connectWithUs.${key}.label`)}</span>
                              <span className="block text-xs leading-snug text-cream-fixed/60">{t(`connectWithUs.${key}.description`)}</span>
                            </span>
                            <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-cream-fixed/50 transition-transform group-hover:translate-x-0.5" />
                          </>
                        );
                        const cls = "group flex w-full items-center gap-4 rounded-2xl bg-cream-fixed/[0.06] p-4 text-left transition-colors hover:bg-cream-fixed/[0.12]";
                        return <li key={key}>{modal ? <button type="button" onClick={() => setContactOpen(true)} className={cls}>{inner}</button> : <Link to={to} className={cls}>{inner}</Link>}</li>;
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          </>
        )}
      </main>
      {ready && <Footer />}

      {/* Panneau de demande (service créé depuis l'admin, sans page dédiée) : monté à l'ouverture seulement, car il lit l'URL. */}
      {panel && (
        <Suspense fallback={null}>
          <ServiceRequestPanel open onClose={() => setPanel(null)} serviceKey={panel.key} name={panel.name} description={panel.description} soon={panel.soon} />
        </Suspense>
      )}
      {contactOpen && <ContactModal onClose={() => setContactOpen(false)} context={c.join.contactContext} />}
    </div>
  );
}
