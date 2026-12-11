"use client";
// Page /infos, version 3 (décembre 2026) — propre à /fr/infos, /en/infos et /infos (route historique).
// Direction : page produit claire en bleu ardoise. Titre serif, deux boutons, scène avec un téléphone (aperçu des
// services réels) et des repères flottants, bandeau partenaires, puis sections aérées et panneaux sombres arrondis.
// Isolation : ce composant et infos.module.css ne servent qu'à cette page. Il réutilise SANS LES MODIFIER l'en-tête,
// le pied de page, les données, les traductions et quelques composants du port (src/port). Aucune donnée nouvelle.
import { Suspense, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Bus, Check, LayoutDashboard, LayoutGrid, Mail, Compass, GraduationCap, Home, Languages, Mountain, Package, ShoppingBag, Smartphone, Plus, Play, UtensilsCrossed, Wallet } from "lucide-react";
import InfosNav from "./InfosNav.jsx";
import InfosHero from "./InfosHero.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import { Link } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import Carousel from "@/port/components/sections/Carousel.jsx";
import ServiceRequestPanel from "@/port/components/services/ServiceRequestPanel.jsx";
import DemoPlayer from "@/port/components/sections/DemoPlayer.jsx";
import ContactModal from "@/port/components/sections/ContactModal.jsx";
import { servicePath, SERVICE_PAGES } from "@/port/data/hServicePages.js";
import { useServiceCatalog, resolveServices } from "@/port/hooks/useServiceCatalog.js";
import { PARTNER_META, getPartnerContent } from "@/port/data/partners.js";
import { INFOS_COPY } from "./copy.js";
import { PHOTOS } from "../afrique-photos.js";
import s from "./infos.module.css";

const LANGS = ["FR", "EN", "SW", "BEM"]; // langues déjà affichées par la section interprétation existante
const GOLD = "var(--sl-accent-dark)"; // accent bleu ardoise clair, lisible sur les panneaux sombres
// Dégradés des cartes partenaires, déclinés dans la palette bleu ardoise de la page.
// Icônes des services (pictogrammes sobres à la place des illustrations).
const SERVICE_ICONS = {
  h_transport_bus: Bus, h_transport_colis: Package, h_logement: Home, h_restaurant: UtensilsCrossed,
  h_tourisme: Mountain, h_learning: GraduationCap, h_money: Wallet, h_translate: Languages, h_shopping: ShoppingBag,
};
// Variables lues par le carrousel du port (points et boutons), dans la palette bleu ardoise.
const PARTNER_VARS = { "--hc-gold": "var(--color-coffee)", "--hc-ink": "var(--color-ink)", "--hc-line": "var(--color-line)", "--hc-line-strong": "var(--color-line)", "--hc-clay": "var(--color-coffee)", "--hc-mist": "var(--color-ink-soft)" };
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

            {/* ── 02 Services : cartes sobres avec icône ─────────────────── */}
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

                <ul className="mt-14 sm:mt-16 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {list.map((item, i) => {
                    const { label, description } = labelsFor(item);
                    const hasPage = Boolean(SERVICE_PAGES[item.key]);
                    const Icon = SERVICE_ICONS[item.key] || LayoutGrid;
                    const body = (
                      <>
                        <span className="flex items-start justify-between gap-3">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-latte-soft text-coffee transition-colors duration-300 group-hover:bg-ink group-hover:text-cream">
                            <Icon size={22} strokeWidth={1.75} aria-hidden="true" />
                          </span>
                          {item.disabled
                            ? <span className="whitespace-nowrap rounded-full bg-cream px-3 py-1 text-xs font-medium text-ink-faint ring-1 ring-line">{c.soon}</span>
                            : <ArrowUpRight size={20} aria-hidden="true" className="text-ink-faint transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />}
                        </span>
                        <span className="mt-5 sm:mt-8 block text-lg sm:text-xl font-semibold tracking-tight text-ink">{label}</span>
                        <span className="mt-2 block text-[0.95rem] leading-relaxed text-ink-soft">{description}</span>
                        <span className="mt-4 sm:mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-coffee">
                          {c.open}<ArrowRight size={15} aria-hidden="true" className="transition-transform duration-300 group-hover:translate-x-1" />
                        </span>
                      </>
                    );
                    const cls = "group flex h-full w-full flex-col rounded-3xl bg-surface p-5 sm:p-7 text-left ring-1 ring-line transition-all duration-300 ease-out hover:-translate-y-1 hover:ring-coffee/30 hover:shadow-[0_30px_60px_-36px_rgba(17,27,39,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coffee";
                    return (
                      <li key={item.key} style={{ "--d": `${(i % 3) * 80}ms` }} className={s.show}>
                        {hasPage ? <Link to={servicePath(item.key)} className={cls}>{body}</Link>
                          : <button type="button" onClick={() => setPanel({ key: item.key, name: label, description, soon: item.disabled })} className={cls}>{body}</button>}
                      </li>
                    );
                  })}
                </ul>

                <div className={`${s.show} mt-4 grid gap-6 rounded-3xl bg-ink p-7 text-cream sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center`}>
                  <div>
                    <p className="font-display text-2xl sm:text-3xl leading-tight">{c.partnerTitle}</p>
                    <p className="mt-2 max-w-2xl text-sm sm:text-base leading-relaxed opacity-70">{c.partnerBody}</p>
                  </div>
                  <Link to="#rejoindre" className="inline-flex items-center justify-center gap-2 rounded-full bg-cream px-7 py-4 text-sm font-semibold text-ink transition-opacity hover:opacity-90">
                    {c.partnerCta}<ArrowRight size={16} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </section>

            {/* ── 03 Parcours : texte et étapes à gauche, démo réelle à droite, sur fond clair ── */}
            <section id="marketplace" className={`${s.anchor} bg-cream px-5 sm:px-6 py-28 sm:py-40`}>
              <div className="mx-auto grid max-w-content gap-14 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:gap-16">
                <div>
                  <Kicker className={s.show}>{t("marketplace.eyebrow")}</Kicker>
                  <h2 className={`${s.show} mt-5 font-display text-[2.6rem] sm:text-6xl leading-[1.02] tracking-[-0.02em] text-ink`} style={{ "--d": "80ms" }}>{t("marketplace.heading")}</h2>
                  <p className={`${s.show} mt-6 text-lg leading-relaxed text-ink-soft`} style={{ "--d": "140ms" }}>{t("marketplace.lead")}</p>
                  <ol className="mt-10 border-t border-line">
                    {steps.map((st, i) => (
                      <li key={st.title} style={{ "--d": `${180 + i * 80}ms` }} className={`${s.show} flex gap-5 border-b border-line py-5`}>
                        <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-sm font-semibold text-coffee ring-1 ring-line">{i + 1}</span>
                        <span>
                          <span className="block font-semibold text-ink">{st.title}</span>
                          <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{st.text}</span>
                        </span>
                      </li>
                    ))}
                  </ol>
                </div>
                <div className={`${s.show} relative`} style={{ "--d": "120ms" }}>
                  <span aria-hidden="true" className="absolute -inset-6 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--sl-glow),transparent)]" />
                  <div className="rounded-[2rem] bg-surface p-2.5 shadow-[0_50px_100px_-50px_rgba(17,27,39,0.55)] ring-1 ring-line sm:p-3.5">
                    <DemoPlayer />
                  </div>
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
                  <article id="interpretation" className={`${s.anchor} ${s.show} group relative flex flex-col overflow-hidden rounded-3xl bg-ink-fixed text-cream-fixed`}>
                    {/* Photo libre (Sénégal) : des enfants réunis qui se parlent. */}
                    <div className="relative overflow-hidden">
                      <img src={PHOTOS.tincan.src} alt={c.illus.tincan} width={PHOTOS.tincan.w} height={PHOTOS.tincan.h} style={{ objectPosition: PHOTOS.tincan.pos }} loading="lazy" decoding="async" className="aspect-[800/520] w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]" />
                      <ul className="absolute left-5 top-5 flex gap-1.5 sm:left-7 sm:top-7" aria-label="FR, EN, SW, BEM">
                        {LANGS.map((lg) => <li key={lg} className="rounded-full bg-ink-fixed/85 px-3 py-1 text-xs font-semibold text-cream-fixed backdrop-blur">{lg}</li>)}
                      </ul>
                    </div>
                    <div className="flex flex-1 flex-col p-7 sm:p-10">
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
                    </div>
                  </article>

                  <article id="learning" className={`${s.anchor} ${s.show} group flex flex-col overflow-hidden rounded-3xl bg-cream ring-1 ring-line`} style={{ "--d": "120ms" }}>
                    {/* Photo libre (Guinée équatoriale) : des enfants apprennent à écrire. */}
                    <div className="overflow-hidden">
                      <img src={PHOTOS.ground.src} alt={c.illus.ground} width={PHOTOS.ground.w} height={PHOTOS.ground.h} style={{ objectPosition: PHOTOS.ground.pos }} loading="lazy" decoding="async" className="aspect-[800/520] w-full object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.03]" />
                    </div>
                    <div className="flex flex-1 flex-col p-7 sm:p-10">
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
                    </div>
                  </article>
                </div>
              </div>
            </section>

            {/* ── 05 Partenaires : mise en page d'origine du site (bandeau photo, liste, carrousel), en bleu ardoise ── */}
            <section id="partenaires" className={`${s.anchor} bg-surface pb-28 sm:pb-36`} style={PARTNER_VARS}>
              <div className="relative h-[420px] w-full overflow-hidden bg-ink-fixed sm:h-[480px]">
                {/* Photo libre (Ouganda) : des enfants avancent ensemble sur la route. */}
                <img src={PHOTOS.hands.src} alt={c.illus.hands} width={PHOTOS.hands.w} height={PHOTOS.hands.h} loading="lazy" decoding="async" className="absolute inset-y-0 right-0 h-full w-full object-cover object-[50%_55%] md:w-[70%]" />
                <span aria-hidden="true" className="absolute inset-0 bg-[linear-gradient(0deg,rgba(17,27,39,0.88)_0%,rgba(17,27,39,0.35)_45%,transparent_70%)] md:bg-[linear-gradient(90deg,rgba(17,27,39,0.97)_0%,rgba(17,27,39,0.88)_28%,rgba(17,27,39,0.45)_44%,rgba(17,27,39,0.1)_58%,transparent_68%)]" />
                <div className={`${s.show} absolute inset-0 mx-auto flex max-w-content flex-col justify-end px-5 pb-10 sm:px-6`}>
                  <p className="text-sm font-semibold text-(--sl-accent-dark)">{t("partners.label")} : {partners.length} {t("partners.activeMembers")}</p>
                  <h2 className="mt-3 max-w-[18ch] font-display italic text-cream-fixed" style={{ fontSize: "clamp(2rem, 1.5rem + 2vw, 3rem)", lineHeight: 1.15 }}>{t("partners.heading")}</h2>
                </div>
              </div>
              <div className="mx-auto mt-16 max-w-content px-5 sm:px-6">
                <p className={`${s.show} max-w-xl leading-relaxed text-ink-soft`}>{t("partners.lead")}</p>
                <ul className="mt-12">
                  {partners.map((p, i) => (
                    <li key={p.slug} style={{ "--d": `${i * 80}ms` }} className={s.show}>
                      <Link to={`/partenaires/${p.slug}`} className="group flex items-center gap-4 rounded-2xl border-t border-line px-4 py-5 transition-colors hover:bg-latte-soft/60 sm:gap-6">
                        <span className="w-6 text-xs font-semibold text-coffee">{pad(i + 1)}</span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5 sm:flex-row sm:items-center sm:gap-6">
                          <span className="font-display text-lg italic text-ink sm:min-w-[10rem]">{p.name}</span>
                          <span className="text-sm text-ink-soft">{p.role}</span>
                        </span>
                        <ArrowUpRight size={16} aria-hidden="true" className="text-ink-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-coffee" />
                      </Link>
                    </li>
                  ))}
                </ul>
                <div className="mt-16">
                  <Carousel>
                    {partners.map((p) => (
                      <Link key={p.slug} to={`/partenaires/${p.slug}`} className="flex w-[280px] flex-col rounded-2xl bg-cream p-8 transition-transform duration-300 hover:-translate-y-1.5 sm:w-[320px]">
                        <span aria-hidden="true" className="mb-5 flex h-12 w-12 items-center justify-center rounded-full ring-[1.5px] ring-coffee"><span className="font-display text-xl italic text-ink">{p.initial}</span></span>
                        <span className="font-display text-[1.35rem] italic text-ink">{p.name}</span>
                        <span className="mt-3 flex-1 text-[0.92rem] leading-relaxed text-ink-soft">{p.text}</span>
                        <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-coffee">{t("services.learnMore")}<ArrowUpRight size={13} aria-hidden="true" /></span>
                      </Link>
                    ))}
                    <article className="flex w-[280px] flex-col justify-between rounded-2xl border border-dashed border-line p-8 sm:w-[320px]">
                      <div>
                        <h3 className="font-display text-[1.35rem] italic text-ink">{t("partners.yourCompany")}</h3>
                        <p className="mt-3 text-[0.92rem] leading-relaxed text-ink-soft">{t("partners.joinText")}</p>
                      </div>
                      <a href="#rejoindre" className="group mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-coffee">{t("partners.becomePartner")}<ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></a>
                    </article>
                  </Carousel>
                </div>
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

            {/* ── 07 Rejoindre : appel final sobre, sur fond clair ───────── */}
            <section id="rejoindre" className={`${s.anchor} border-t border-line bg-surface px-5 sm:px-6 py-28 sm:py-40`}>
              <div className="mx-auto max-w-content">
                <div className="mx-auto max-w-3xl text-center">
                  <Kicker className={s.show}>{c.join.kicker}</Kicker>
                  <h2 className={`${s.show} mt-6 font-display text-ink`} style={{ "--d": "80ms", fontSize: "clamp(2.6rem, 1.4rem + 4.6vw, 5.5rem)", lineHeight: 1.02, letterSpacing: "-0.025em" }}>{c.join.heading}</h2>
                  <p className={`${s.show} mx-auto mt-7 max-w-2xl text-lg sm:text-xl leading-relaxed text-ink-soft`} style={{ "--d": "140ms" }}>{c.join.lead}</p>
                  <div className={`${s.show} mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row`} style={{ "--d": "200ms" }}>
                    <button type="button" onClick={() => setContactOpen(true)} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-base font-medium text-cream transition-colors hover:bg-coffee-dark sm:w-auto">
                      <Mail size={17} aria-hidden="true" />{c.join.write}
                    </button>
                    <Link to="/connexion" className="group inline-flex w-full items-center justify-center gap-1.5 rounded-full px-6 py-4 text-base font-medium text-coffee hover:underline underline-offset-4 sm:w-auto">
                      {c.join.dashboard}<ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                    </Link>
                  </div>
                </div>

                <ol className="mt-20 grid gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:mt-24 md:grid-cols-3">
                  {c.join.steps.map(([title, text], i) => (
                    <li key={title} style={{ "--d": `${i * 90}ms` }} className={`${s.show} bg-surface p-8 sm:p-10`}>
                      <span className="text-sm font-semibold tabular-nums text-coffee">{pad(i + 1)}</span>
                      <h3 className="mt-4 text-lg font-semibold text-ink">{title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{text}</p>
                    </li>
                  ))}
                </ol>
                <p className="mx-auto mt-10 max-w-2xl text-center text-sm sm:text-base leading-relaxed text-ink-soft">
                  <strong className="font-semibold text-ink">{c.join.projectTitle}</strong> {c.join.projectText}
                </p>

                <div id="contact" className={`${s.anchor} mt-20`}>
                  <p className="text-sm font-semibold text-ink-faint">{t("connectWithUs.heading")}</p>
                  <ul className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                    {shortcuts.map(({ key, to, modal, Icon }) => {
                      const inner = (
                        <>
                          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-latte-soft text-coffee"><Icon size={18} aria-hidden="true" /></span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-semibold text-ink">{t(`connectWithUs.${key}.label`)}</span>
                            <span className="block text-xs leading-snug text-ink-soft">{t(`connectWithUs.${key}.description`)}</span>
                          </span>
                          <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-ink-faint transition-transform group-hover:translate-x-0.5" />
                        </>
                      );
                      const cls = "group flex w-full items-center gap-4 rounded-2xl bg-cream p-4 text-left ring-1 ring-line transition-all hover:bg-surface hover:shadow-[0_20px_40px_-30px_rgba(17,27,39,0.45)]";
                      return <li key={key}>{modal ? <button type="button" onClick={() => setContactOpen(true)} className={cls}>{inner}</button> : <Link to={to} className={cls}>{inner}</Link>}</li>;
                    })}
                  </ul>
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
