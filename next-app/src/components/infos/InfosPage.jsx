"use client";
// Page /infos, version 2 (décembre 2026) — propre à /fr/infos, /en/infos et /infos (route historique).
// Direction : immersive et visuelle. Ouverture plein cadre sur photo, manifeste en très grande typographie,
// mosaïque illustrée des services, parcours sur fond sombre avec la démo, partenaires en cartes couleur, appel final.
// Isolation : ce composant et infos.module.css ne servent qu'à cette page. Il réutilise SANS LES MODIFIER l'en-tête,
// le pied de page, les données, les traductions et quelques composants du port (src/port). Aucune donnée nouvelle.
import { Suspense, useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, LayoutDashboard, Mail, Compass, GraduationCap, Smartphone, Plus, Play } from "lucide-react";
import NavBar from "@/port/components/layout/NavBar.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import { Link } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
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
const GOLD = "#E4B968"; // accent doré déjà utilisé par le site sur fond sombre
const pad = (n) => String(n).padStart(2, "0");

/** Sur-titre de section : sobre, une seule couleur d'accent. */
function Kicker({ children, dark = false, className = "" }) {
  return <p className={`text-base sm:text-lg font-semibold ${dark ? "text-[#E4B968]" : "text-coffee"} ${className}`}>{children}</p>;
}

export default function InfosPage() {
  const { lang, t } = useLanguage();
  const c = INFOS_COPY[lang] || INFOS_COPY.fr;
  const { list } = resolveServices(useServiceCatalog());
  const partners = PARTNER_META.map((m) => ({ ...m, ...getPartnerContent(t, m) }));
  const [panel, setPanel] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  // Performance (réserve C-08 sur /infos) : le HTML statique ne contient que l'ouverture, comme les autres pages
  // du port. Le reste est rendu juste après l'hydratation, sans écran d'attente.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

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
    <div id="top" className="min-h-screen bg-cream text-ink">
      <NavBar />
      <main>
        {/* ── Ouverture : titre géant centré, puis grande photo ─────────── */}
        <section className="bg-surface px-5 sm:px-6 pt-32 sm:pt-40 text-center">
          <p className="text-sm sm:text-base font-semibold text-coffee">{t("hero.badge")}</p>
          <h1 className="mx-auto mt-5 max-w-5xl font-display text-ink" style={{ fontSize: "clamp(2.9rem, 1.2rem + 6.4vw, 7.25rem)", lineHeight: 1.0, letterSpacing: "-0.02em", fontWeight: 420 }}>
            {t("hero.titleStart")} <em className="italic text-coffee">{t("hero.titleEm")}</em>
          </h1>
          <p className="mx-auto mt-8 max-w-2xl text-lg sm:text-[1.35rem] leading-relaxed text-ink-soft">{t("hero.lead")}</p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
            <Link to="#explorer" className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-base font-medium text-cream transition-colors hover:bg-coffee-dark">
              {c.heroPrimary}
            </Link>
            <Link to="#rejoindre" className="group inline-flex items-center gap-1.5 text-base font-medium text-coffee hover:underline underline-offset-4">
              {c.heroSecondary}<ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
          <figure className="mx-auto mt-16 sm:mt-20 max-w-[96rem] overflow-hidden rounded-[1.5rem] sm:rounded-[2.25rem] bg-latte-soft">
            <img src="/images/hero.jpg" alt={c.photoAlt} width={1672} height={941} fetchPriority="high" decoding="async"
              className="block w-full aspect-[4/3] sm:aspect-[16/9] lg:aspect-[2.2/1] object-cover object-[30%_center] sm:object-center" />
          </figure>
        </section>

        {ready && (
          <>
            {/* ── Repères + sommaire ─────────────────────────────────────── */}
            <section aria-label={c.toc} className="bg-surface px-5 sm:px-6 pt-16 sm:pt-24 pb-10">
              <dl className="mx-auto grid max-w-content grid-cols-2 lg:grid-cols-4 gap-y-10 text-center">
                {facts.map((f) => (
                  <div key={f.label} className="px-3">
                    <dt className="sr-only">{f.label}</dt>
                    <dd className="font-display text-5xl sm:text-6xl text-ink tabular-nums">{f.n}</dd>
                    <dd className="mx-auto mt-2 max-w-[14rem] text-sm sm:text-base leading-snug text-ink-soft">{f.label}</dd>
                  </div>
                ))}
              </dl>
              <p className="mx-auto mt-14 flex max-w-content flex-wrap items-baseline justify-center gap-x-7 gap-y-2 text-center">
                <span className="w-full sm:w-auto text-sm text-ink-faint">{t("hero.alreadyIn")}</span>
                {partners.map((p) => <Link key={p.slug} to={`/partenaires/${p.slug}`} className="font-display italic text-xl text-ink-soft hover:text-coffee">{p.name}</Link>)}
              </p>
              <nav aria-label={c.toc} className={`${s.toc} mx-auto mt-10 max-w-content overflow-x-auto -mx-5 px-5 sm:mx-auto sm:px-0`}>
                <ol className="mx-auto flex w-max gap-2">
                  {c.nav.map(([id, label]) => (
                    <li key={id}><a href={`#${id}`} className="inline-flex rounded-full bg-cream px-4 py-2 text-sm text-ink-soft transition-colors hover:bg-latte-soft hover:text-ink">{label}</a></li>
                  ))}
                </ol>
              </nav>
            </section>

            {/* ── 01 Manifeste ───────────────────────────────────────────── */}
            <section id="about" className={`${s.anchor} bg-cream px-5 sm:px-6 py-28 sm:py-40`}>
              <div className="mx-auto max-w-content">
                <Kicker className={`${s.reveal} text-center`}>{t("about.eyebrow")}</Kicker>
                <h2 className={`${s.reveal} mx-auto mt-6 max-w-5xl text-center font-display italic text-ink`} style={{ fontSize: "clamp(2.4rem, 1.3rem + 4.6vw, 5.6rem)", lineHeight: 1.04, letterSpacing: "-0.015em" }}>
                  {t("about.heading")}
                </h2>
                <ol className="mt-20 sm:mt-28 grid gap-14 md:grid-cols-3 md:gap-12">
                  {stages.map((st, i) => (
                    <li key={st.tag} className={s.reveal}>
                      <p className="font-display text-6xl leading-none text-coffee" aria-hidden="true">{pad(i + 1)}</p>
                      <h3 className="mt-5 text-xl font-semibold text-ink first-letter:uppercase">{st.tag}</h3>
                      <p className="mt-3 text-[1.05rem] leading-relaxed text-ink-soft">{st.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* ── 02 Services : mosaïque illustrée ───────────────────────── */}
            <section id="explorer" className={`${s.anchor} bg-surface px-5 sm:px-6 py-28 sm:py-40`}>
              <div id="services" className="mx-auto max-w-content">
                <div className={`${s.reveal} mx-auto max-w-3xl text-center`}>
                  <Kicker>{c.servicesKicker}</Kicker>
                  <h2 className="mt-5 font-display text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em] text-ink">{t("exploreServices.heading")}</h2>
                  <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-ink-soft">{t("exploreServices.lead")}</p>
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
                    const cls = "group relative block h-full w-full overflow-hidden rounded-2xl sm:rounded-3xl bg-ink-fixed focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coffee";
                    return (
                      <li key={item.key} className={`${s.reveal} ${big ? "col-span-2 row-span-2" : ""}`}>
                        {hasPage ? <Link to={servicePath(item.key)} className={cls} aria-label={label}>{body}</Link>
                          : <button type="button" onClick={() => setPanel({ key: item.key, name: label, description, soon: item.disabled })} className={cls}>{body}</button>}
                      </li>
                    );
                  })}
                </ul>

                <div className={`${s.reveal} mt-4 grid gap-6 rounded-3xl bg-cream p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center`}>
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
            <section id="marketplace" className={`${s.anchor} bg-ink-fixed px-5 sm:px-6 py-28 sm:py-40 text-cream-fixed`}>
              <div className="mx-auto max-w-content">
                <div className={`${s.reveal} mx-auto max-w-3xl text-center`}>
                  <Kicker dark>{t("marketplace.eyebrow")}</Kicker>
                  <h2 className="mt-5 font-display text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em]">{t("marketplace.heading")}</h2>
                  <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-cream-fixed/70">{t("marketplace.lead")}</p>
                </div>
                <div className={`${s.reveal} mx-auto mt-16 sm:mt-20 max-w-5xl`}>
                  <DemoPlayer />
                </div>
                <ol className="mt-16 sm:mt-20 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
                  {steps.map((st, i) => (
                    <li key={st.title} className={`${s.reveal} border-t border-cream-fixed/15 pt-6`}>
                      <span className="font-display italic text-5xl leading-none" style={{ color: GOLD }}>{i + 1}</span>
                      <h3 className="mt-5 font-display text-xl">{st.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-cream-fixed/65">{st.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </section>

            {/* ── 04 Métiers ─────────────────────────────────────────────── */}
            <section id="metiers" className={`${s.anchor} bg-surface px-5 sm:px-6 py-28 sm:py-40`}>
              <div className="mx-auto max-w-content">
                <div className={`${s.reveal} text-center`}>
                  <Kicker>{c.metiersKicker}</Kicker>
                  <h2 className="mt-5 font-display text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em] text-ink">{c.metiersHeading}</h2>
                </div>
                <div className="mt-16 sm:mt-20 grid gap-5 lg:grid-cols-2">
                  <article id="interpretation" className={`${s.anchor} ${s.reveal} relative isolate flex min-h-[38rem] flex-col justify-end overflow-hidden rounded-3xl bg-ink-fixed p-7 sm:p-10 text-cream-fixed`}>
                    <img src="/images/interpretation.jpg" alt="" width={792} height={881} loading="lazy" decoding="async" className="absolute inset-0 -z-20 h-full w-full object-cover object-[center_25%]" />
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

                  <article id="learning" className={`${s.anchor} ${s.reveal} flex flex-col rounded-3xl bg-cream p-7 sm:p-10`}>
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
              <div className={`${s.reveal} mx-auto max-w-3xl text-center`}>
                <Kicker>{`${t("partners.label")} · ${partners.length} ${t("partners.activeMembers")}`}</Kicker>
                <h2 className="mt-5 font-display text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em] italic text-ink">{t("partners.heading")}</h2>
                <p className="mx-auto mt-6 max-w-2xl text-lg sm:text-xl leading-relaxed text-ink-soft">{t("partners.lead")}</p>
              </div>
              <div className="mx-auto max-w-content">
                <ul className="mt-16 sm:mt-20 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {partners.map((p) => (
                    <li key={p.slug} className={s.reveal}>
                      <Link to={`/partenaires/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-3xl bg-surface transition-transform duration-300 hover:-translate-y-1">
                        <span className="relative flex h-40 items-end p-6" style={{ background: p.gradient }}>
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

            {/* ── 06 Questions ───────────────────────────────────────────── */}
            <section id="faq" className={`${s.anchor} bg-surface px-5 sm:px-6 py-28 sm:py-40`}>
              <div className="mx-auto max-w-3xl">
                <div className={`${s.reveal} text-center`}>
                  <Kicker>{t("faq.eyebrow")}</Kicker>
                  <h2 className="mt-5 font-display text-[2.6rem] sm:text-6xl lg:text-7xl leading-[1.02] tracking-[-0.015em] italic text-ink">{t("faq.heading")}</h2>
                </div>
                <div className="mt-14 sm:mt-16 border-t border-line">
                  {faqItems.map((item, i) => (
                    <details key={item.q} className={`${s.faq} border-b border-line`} open={i === 0}>
                      <summary className="flex cursor-pointer items-start justify-between gap-6 py-6 text-lg sm:text-xl font-semibold text-ink">
                        {item.q}
                        <span className={`${s.sign} mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-latte-soft text-coffee-dark`} aria-hidden="true"><Plus size={15} /></span>
                      </summary>
                      <p className="-mt-1 pb-6 pr-10 leading-relaxed text-ink-soft">{item.a}</p>
                    </details>
                  ))}
                </div>
              </div>
            </section>

            {/* ── 07 Rejoindre : appel final ─────────────────────────────── */}
            <section id="rejoindre" className={`${s.anchor} bg-ink-fixed px-5 sm:px-6 py-28 sm:py-40 text-cream-fixed`}>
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
                      <li key={title} className={`${s.reveal} border-t border-cream-fixed/15 pt-6`}>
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
