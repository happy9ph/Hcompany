"use client";
// Page /infos (refonte décembre 2026) — propre à /fr/infos, /en/infos et /infos (route historique).
// Isolation : ce composant et ses styles (infos.module.css) ne servent qu'à cette page. Il réutilise SANS LES MODIFIER
// l'en-tête, le pied de page, les données et quelques composants du port (src/port) : contenu, liens et données restent
// ceux du site actuel. Aucune nouvelle donnée n'est introduite (voir copy.js).
import { Suspense, useEffect, useState } from "react";
import { ArrowRight, ArrowUpRight, Check, LayoutDashboard, Mail, Compass, GraduationCap, Smartphone, Plus } from "lucide-react";
import NavBar from "@/port/components/layout/NavBar.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import { Link } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import ServicePhoto from "@/port/components/art/ServicePhoto.jsx";
import ServiceRequestPanel from "@/port/components/services/ServiceRequestPanel.jsx";
import DemoPlayer from "@/port/components/sections/DemoPlayer.jsx";
import ContactModal from "@/port/components/sections/ContactModal.jsx";
import { servicePath, SERVICE_PAGES } from "@/port/data/hServicePages.js";
import { useServiceCatalog, resolveServices } from "@/port/hooks/useServiceCatalog.js";
import { PARTNER_META, getPartnerContent } from "@/port/data/partners.js";
import { INFOS_COPY } from "./copy.js";
import s from "./infos.module.css";

const LANGS = ["FR", "EN", "SW", "BEM"]; // langues déjà affichées par la section interprétation actuelle
const pad = (n) => String(n).padStart(2, "0");

/** En-tête de section : numéro de chapitre, sur-titre, titre et chapeau. */
function SectionHead({ num, kicker, title, lead, italic = false, dark = false, className = "" }) {
  return (
    <div className={`${s.reveal} ${className}`}>
      <p className={`flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] ${dark ? "text-[#E4B968]" : "text-coffee"}`}>
        <span className="font-mono tracking-normal">{num}</span>
        <span aria-hidden="true" className={`h-px w-8 ${dark ? "bg-cream-fixed/30" : "bg-line"}`} />
        {kicker}
      </p>
      <h2 className={`mt-5 font-display text-[2rem] sm:text-5xl leading-[1.08] tracking-[-0.015em] ${italic ? "italic" : ""} ${dark ? "text-cream-fixed" : "text-ink"}`}>{title}</h2>
      {lead && <p className={`mt-5 max-w-2xl text-base sm:text-lg leading-relaxed ${dark ? "text-cream-fixed/70" : "text-ink-soft"}`}>{lead}</p>}
    </div>
  );
}

export default function InfosPage() {
  const { lang, t } = useLanguage();
  const c = INFOS_COPY[lang] || INFOS_COPY.fr;
  const { list } = resolveServices(useServiceCatalog());
  const partners = PARTNER_META.map((m) => ({ ...m, ...getPartnerContent(t, m) }));
  const [panel, setPanel] = useState(null);
  const [contactOpen, setContactOpen] = useState(false);
  // Performance (réserve C-08 sur /infos) : le HTML statique ne contient que l'ouverture (en-tête, titre, photo,
  // repères, sommaire), comme les autres pages du port (~11 Ko). Le reste de la page est rendu juste après
  // l'hydratation, sans écran d'attente. Un HTML complet (~87 Ko) divisait par deux le débit du serveur en test local.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  // Arrivée par une navigation programmée vers /infos#ancre (ex. après connexion) : le contenu est rendu
  // tout de suite (aucun écran d'attente), un seul défilement suffit.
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
        {/* ── Ouverture ─────────────────────────────────────────────── */}
        <section className="px-5 sm:px-6 pt-28 sm:pt-32 lg:pt-36 pb-14 lg:pb-20">
          <div className="max-w-content mx-auto grid lg:grid-cols-[1.08fr_0.92fr] gap-12 lg:gap-16 items-center">
            <div>
              <p className="inline-flex items-center gap-2.5 rounded-full border border-line bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-soft">
                <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-coffee" />
                {t("hero.badge")}
              </p>
              <h1 className="mt-7 font-display text-ink" style={{ fontSize: "clamp(2.45rem, 1.5rem + 3.6vw, 4.5rem)", lineHeight: 1.04, letterSpacing: "-0.022em", fontWeight: 450 }}>
                {t("hero.titleStart")} <em className="italic text-coffee">{t("hero.titleEm")}</em>
              </h1>
              <p className="mt-7 max-w-xl text-lg leading-relaxed text-ink-soft">{t("hero.lead")}</p>
              <div className="mt-9 flex flex-col sm:flex-row gap-3">
                <Link to="#explorer" className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark">
                  {c.heroPrimary}<ArrowRight size={16} aria-hidden="true" />
                </Link>
                <Link to="#rejoindre" className="inline-flex items-center justify-center rounded-full border border-line bg-surface px-7 py-3.5 text-sm font-medium text-ink transition-colors hover:border-coffee-light">
                  {c.heroSecondary}
                </Link>
              </div>
              <div className="mt-12 border-t border-line pt-6">
                <p className="text-xs uppercase tracking-[0.16em] text-ink-faint">{t("hero.alreadyIn")}</p>
                <ul className="mt-3 flex flex-wrap gap-x-7 gap-y-2">
                  {partners.map((p) => (
                    <li key={p.slug}><Link to={`/partenaires/${p.slug}`} className="font-display italic text-lg text-ink-soft transition-colors hover:text-coffee">{p.name}</Link></li>
                  ))}
                </ul>
              </div>
            </div>

            <figure className="relative">
              <div className="overflow-hidden rounded-[1.75rem] border border-line bg-latte-soft shadow-[0_40px_80px_-50px_rgba(30,26,23,0.55)]">
                <img
                  src="/images/hero.jpg"
                  alt={c.photoAlt}
                  width={1672}
                  height={941}
                  fetchPriority="high"
                  decoding="async"
                  className="block w-full aspect-[4/3] lg:aspect-[4/5] object-cover object-[30%_center]"
                />
              </div>
            </figure>
          </div>
        </section>

        {ready && (
          <>
        {/* ── Repères (chiffres tirés du contenu existant) + sommaire ─────── */}
        <section aria-label={c.toc} className="px-5 sm:px-6 pt-10 pb-6">
          <div className="max-w-content mx-auto">
            <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden border-y border-line bg-line">
              {facts.map((f) => (
                <div key={f.label} className="bg-cream py-7 px-5 sm:px-6 odd:pl-0 lg:odd:pl-6 lg:first:pl-0">
                  <dt className="sr-only">{f.label}</dt>
                  <dd className="font-display text-4xl sm:text-5xl text-ink tabular-nums">{f.n}</dd>
                  <dd className="mt-2 text-sm leading-snug text-ink-soft">{f.label}</dd>
                </div>
              ))}
            </dl>
            <nav aria-label={c.toc} className={`${s.toc} mt-6 -mx-5 px-5 sm:mx-0 sm:px-0 overflow-x-auto`}>
              <ol className="flex gap-2 w-max">
                {c.nav.map(([id, label], i) => (
                  <li key={id}>
                    <a href={`#${id}`} className="inline-flex items-center gap-2 rounded-full border border-line px-4 py-2 text-sm text-ink-soft transition-colors hover:border-coffee-light hover:text-ink">
                      <span className="font-mono text-[0.7rem] text-coffee">{pad(i + 1)}</span>{label}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </section>

        {/* ── 01 Vision ──────────────────────────────────────────────── */}
        <section id="about" className={`${s.anchor} px-5 sm:px-6 py-20 sm:py-28`}>
          <div className="max-w-content mx-auto">
            <SectionHead num="01" kicker={t("about.eyebrow")} title={t("about.heading")} italic className="max-w-3xl" />
            <p className={`${s.reveal} mt-14 text-xs font-semibold uppercase tracking-[0.16em] text-ink-faint`}>{c.visionKicker}</p>
            <ol className="mt-5 grid md:grid-cols-3 gap-10 md:gap-8 border-t border-line pt-10">
              {stages.map((st, i) => (
                <li key={st.tag} className={`${s.reveal} relative`}>
                  <span className="font-display italic text-5xl text-latte leading-none" aria-hidden="true">{["I", "II", "III"][i]}</span>
                  <h3 className="mt-5 text-xs font-semibold uppercase tracking-[0.16em] text-coffee">{st.tag}</h3>
                  <p className="mt-3 leading-relaxed text-ink-soft">{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── 02 Services ────────────────────────────────────────────── */}
        <section id="explorer" className={`${s.anchor} px-5 sm:px-6 py-20 sm:py-28 bg-surface border-y border-line`}>
          <div id="services" className="max-w-content mx-auto">
            <div className="grid lg:grid-cols-[1fr_auto] gap-6 items-end">
              <SectionHead num="02" kicker={c.servicesKicker} title={t("exploreServices.heading")} lead={t("exploreServices.lead")} />
              <p className="hidden lg:block font-display text-8xl leading-none text-line tabular-nums" aria-hidden="true">{pad(list.length)}</p>
            </div>

            <ul className="mt-12 sm:mt-14 grid gap-3 sm:gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((item, i) => {
                const { label, description } = labelsFor(item);
                const hasPage = Boolean(SERVICE_PAGES[item.key]);
                const body = (
                  <>
                    <div className="relative w-24 sm:w-full shrink-0 self-stretch sm:self-auto sm:aspect-[16/10] overflow-hidden rounded-xl bg-latte-soft">
                      <ServicePhoto name={item.key} className="absolute inset-0 w-full h-full transition-transform duration-700 ease-out group-hover:scale-[1.04]" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col sm:pt-5 sm:px-1">
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-mono text-[0.7rem] text-ink-faint">{pad(i + 1)}</span>
                        <span className={`rounded-full px-2.5 py-0.5 text-[0.65rem] font-semibold uppercase tracking-wider ${item.disabled ? "bg-latte-soft text-ink-soft" : "bg-coffee/10 text-coffee-dark"}`}>
                          {item.disabled ? c.soon : c.available}
                        </span>
                      </div>
                      <h3 className="mt-2 font-display text-xl sm:text-2xl leading-tight text-ink">{label}</h3>
                      <p className="mt-1.5 flex-1 text-sm leading-relaxed text-ink-soft">{description}</p>
                      <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-ink group-hover:text-coffee-dark">
                        {c.open}<ArrowUpRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                      </span>
                    </div>
                  </>
                );
                const cls = "group flex sm:flex-col gap-4 sm:gap-0 h-full w-full rounded-2xl border border-line bg-cream p-3 sm:p-4 text-left transition-[border-color,box-shadow] duration-300 hover:border-coffee-light hover:shadow-[0_24px_48px_-36px_rgba(30,26,23,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coffee";
                return (
                  <li key={item.key} className={s.reveal}>
                    {hasPage ? (
                      <Link to={servicePath(item.key)} className={cls}>{body}</Link>
                    ) : (
                      <button type="button" onClick={() => setPanel({ key: item.key, name: label, description, soon: item.disabled })} className={cls}>{body}</button>
                    )}
                  </li>
                );
              })}
            </ul>

            <div className={`${s.reveal} ${s.grain} mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6 rounded-3xl bg-ink-fixed p-7 sm:p-10 text-cream-fixed`}>
              <div className="max-w-2xl">
                <p className="font-display text-2xl sm:text-3xl leading-tight">{c.partnerTitle}</p>
                <p className="mt-2 text-sm leading-relaxed text-cream-fixed/70">{c.partnerBody}</p>
              </div>
              <Link to="#rejoindre" className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-cream-fixed px-7 py-3.5 text-sm font-medium text-ink-fixed transition-opacity hover:opacity-90">
                {c.partnerCta}<ArrowRight size={16} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── 03 Parcours ────────────────────────────────────────────── */}
        <section id="marketplace" className={`${s.anchor} px-5 sm:px-6 py-20 sm:py-28`}>
          <div className="max-w-content mx-auto grid lg:grid-cols-[1fr_1.1fr] gap-12 lg:gap-16 items-start">
            <div>
              <SectionHead num="03" kicker={t("marketplace.eyebrow")} title={t("marketplace.heading")} lead={t("marketplace.lead")} />
              <ol className="mt-12 relative">
                <span aria-hidden="true" className="absolute left-[1.15rem] top-3 bottom-3 w-px bg-line" />
                {steps.map((st, i) => (
                  <li key={st.title} className={`${s.reveal} relative pl-16 pb-9 last:pb-0`}>
                    <span className="absolute left-0 top-0 flex h-[2.3rem] w-[2.3rem] items-center justify-center rounded-full border border-line bg-surface font-mono text-xs text-coffee">{pad(i + 1)}</span>
                    <h3 className="font-display text-xl text-ink pt-1">{st.title}</h3>
                    <p className="mt-2 text-sm sm:text-base leading-relaxed text-ink-soft">{st.text}</p>
                  </li>
                ))}
              </ol>
            </div>
            <div className={`${s.reveal} lg:sticky lg:top-28`}>
              <DemoPlayer />
            </div>
          </div>
        </section>

        {/* ── 04 Métiers : interprétation & formation ─────────────────── */}
        <section id="metiers" className={`${s.anchor} px-5 sm:px-6 pb-20 sm:pb-28`}>
          <div className="max-w-content mx-auto">
            <SectionHead num="04" kicker={c.metiersKicker} title={c.metiersHeading} />
            <div className="mt-12 grid lg:grid-cols-2 gap-5">
              <article id="interpretation" className={`${s.anchor} ${s.reveal} flex flex-col overflow-hidden rounded-3xl border border-line bg-surface`}>
                <div className="relative aspect-[16/9] overflow-hidden bg-latte-soft">
                  <img src="/images/interpretation.jpg" alt="" width={792} height={881} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover object-[center_30%]" />
                  <ul className="absolute left-4 bottom-4 flex gap-1.5" aria-label="FR, EN, SW, BEM">
                    {LANGS.map((lg) => <li key={lg} className="rounded-full bg-surface/95 px-2.5 py-1 text-[0.7rem] font-semibold text-ink">{lg}</li>)}
                  </ul>
                </div>
                <div className="flex flex-1 flex-col p-7 sm:p-9">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-coffee">{t("interpretation.eyebrow")}</p>
                  <h3 className="mt-3 font-display italic text-3xl text-ink">{t("interpretation.heading")}</h3>
                  <p className="mt-3 leading-relaxed text-ink-soft">{t("interpretation.lead")}</p>
                  <ul className="mt-6 space-y-2.5">
                    {["feature1", "feature2", "feature3"].map((k) => (
                      <li key={k} className="flex gap-3 text-sm text-ink-soft"><Check size={16} aria-hidden="true" className="mt-0.5 shrink-0 text-coffee" />{t(`interpretation.${k}`)}</li>
                    ))}
                  </ul>
                  <div className="mt-auto pt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                    <Link to="#rejoindre" className="inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark">{t("interpretation.cta")}<ArrowRight size={15} aria-hidden="true" /></Link>
                    <Link to="/interpretation" className="text-sm font-medium text-ink underline decoration-line underline-offset-4 transition-colors hover:text-coffee hover:decoration-coffee">{t("interpretation.detailCta")}</Link>
                  </div>
                </div>
              </article>

              <article id="learning" className={`${s.anchor} ${s.reveal} ${s.grain} flex flex-col rounded-3xl bg-[#3B271C] p-7 sm:p-9 text-cream-fixed`}>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#E4B968]">{t("learning.label")}</p>
                <h3 className="mt-3 font-display italic text-3xl">{t("learning.heading")}</h3>
                <p className="mt-3 leading-relaxed text-cream-fixed/75">{t("learning.lead")}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to="/formations" className="inline-flex items-center gap-2 rounded-full bg-cream-fixed px-6 py-3 text-sm font-medium text-ink-fixed transition-opacity hover:opacity-90">{t("learning.seeAll")}<ArrowRight size={15} aria-hidden="true" /></Link>
                  <Link to="/formations/inscription" className="inline-flex items-center rounded-full border border-cream-fixed/30 px-6 py-3 text-sm font-medium text-cream-fixed transition-colors hover:border-cream-fixed/60">{t("learning.register")}</Link>
                </div>
                <div className="mt-9 border-t border-cream-fixed/15 pt-7">
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cream-fixed/60">{t("learning.teamEyebrow")}</p>
                  <p className="mt-2 font-display text-xl">{t("learning.teamHeading")}</p>
                  <p className="mt-2 text-sm leading-relaxed text-cream-fixed/70">{t("learning.teamText")}</p>
                  <ul className="mt-4 flex flex-wrap gap-2">
                    {["teamTag1", "teamTag2", "teamTag3", "teamTag4"].map((k) => <li key={k} className="rounded-full border border-cream-fixed/20 px-3 py-1 text-xs text-cream-fixed/80">{t(`learning.${k}`)}</li>)}
                  </ul>
                  <Link to="/formations/bouquets?plan=equipe#equipe" className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-[#E4B968] hover:underline underline-offset-4">{t("learning.teamCta")}<ArrowUpRight size={15} aria-hidden="true" /></Link>
                </div>
                <div className="mt-auto pt-7"><Link to="/partenaires/u-study" className="group flex items-center gap-4 border-t border-cream-fixed/15 pt-7">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-cream-fixed/10"><Smartphone size={19} aria-hidden="true" /></span>
                  <span className="flex-1 text-sm text-cream-fixed/85">{c.ustudy}</span>
                  <ArrowUpRight size={17} aria-hidden="true" className="text-cream-fixed/60 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </Link></div>
              </article>
            </div>
          </div>
        </section>

        {/* ── 05 Partenaires ─────────────────────────────────────────── */}
        <section id="partenaires" className={`${s.anchor} px-5 sm:px-6 py-20 sm:py-28 bg-surface border-y border-line`}>
          <div className="max-w-content mx-auto">
            <SectionHead num="05" kicker={`${t("partners.label")} · ${partners.length} ${t("partners.activeMembers")}`} title={t("partners.heading")} lead={t("partners.lead")} italic />
            <ul className="mt-12 grid sm:grid-cols-2 gap-px overflow-hidden rounded-3xl border border-line bg-line">
              {partners.map((p, i) => (
                <li key={p.slug} className="bg-surface">
                  <Link to={`/partenaires/${p.slug}`} className="group flex h-full flex-col p-7 sm:p-9 transition-colors hover:bg-cream">
                    <div className="flex items-center justify-between">
                      <span className="flex h-12 w-12 items-center justify-center rounded-full border border-latte font-display italic text-lg text-coffee">{p.initial}</span>
                      <span className="font-mono text-xs text-ink-faint">{pad(i + 1)}</span>
                    </div>
                    <h3 className="mt-6 font-display italic text-2xl text-ink">{p.name}</h3>
                    <p className="mt-1 text-sm font-medium text-coffee">{p.role}</p>
                    <p className="mt-3 flex-1 text-sm leading-relaxed text-ink-soft">{p.text}</p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-ink group-hover:text-coffee-dark">
                      {c.more}<ArrowUpRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── 06 Questions ───────────────────────────────────────────── */}
        <section id="faq" className={`${s.anchor} px-5 sm:px-6 py-20 sm:py-28`}>
          <div className="max-w-content mx-auto grid lg:grid-cols-[0.8fr_1.2fr] gap-10 lg:gap-16">
            <SectionHead num="06" kicker={t("faq.eyebrow")} title={t("faq.heading")} italic className="lg:sticky lg:top-28 h-fit" />
            <div className="border-t border-line">
              {faqItems.map((item, i) => (
                <details key={item.q} className={`${s.faq} border-b border-line`} open={i === 0}>
                  <summary className="flex cursor-pointer items-start justify-between gap-6 py-6 font-display text-lg sm:text-xl text-ink">
                    {item.q}
                    <span className={`${s.sign} mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-line text-ink-soft`} aria-hidden="true"><Plus size={14} /></span>
                  </summary>
                  <p className="-mt-1 pb-6 pr-12 leading-relaxed text-ink-soft">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        {/* ── 07 Rejoindre ───────────────────────────────────────────── */}
        <section id="rejoindre" className={`${s.anchor} ${s.grain} px-5 sm:px-6 py-20 sm:py-28 bg-ink-fixed text-cream-fixed`}>
          <div className="max-w-content mx-auto">
            <div className="grid lg:grid-cols-[1fr_1fr] gap-12 lg:gap-16">
              <div>
                <SectionHead num="07" kicker={c.join.kicker} title={c.join.heading} lead={c.join.lead} dark />
                <div className="mt-9 flex flex-col sm:flex-row gap-3">
                  <button type="button" onClick={() => setContactOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-cream-fixed px-7 py-3.5 text-sm font-medium text-ink-fixed transition-opacity hover:opacity-90">
                    <Mail size={16} aria-hidden="true" />{c.join.write}
                  </button>
                  <Link to="/connexion" className="inline-flex items-center justify-center gap-2 rounded-full border border-cream-fixed/30 px-7 py-3.5 text-sm font-medium text-cream-fixed transition-colors hover:border-cream-fixed/60">
                    <LayoutDashboard size={16} aria-hidden="true" />{c.join.dashboard}
                  </Link>
                </div>
                <p className="mt-9 max-w-xl rounded-2xl border border-cream-fixed/15 p-5 text-sm leading-relaxed text-cream-fixed/75">
                  <strong className="font-semibold text-cream-fixed">{c.join.projectTitle}</strong> {c.join.projectText}
                </p>
              </div>
              <ol className="self-center">
                {c.join.steps.map(([title, text], i) => (
                  <li key={title} className={`${s.reveal} grid grid-cols-[auto_1fr] gap-5 border-t border-cream-fixed/15 py-7 last:border-b`}>
                    <span className="w-8 font-display italic text-4xl leading-none text-[#E4B968]">{i + 1}</span>
                    <div>
                      <h3 className="font-medium text-cream-fixed">{title}</h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-cream-fixed/65">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div id="contact" className={`${s.anchor} mt-16 border-t border-cream-fixed/15 pt-8`}>
              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cream-fixed/50">{t("connectWithUs.heading")}</p>
              <ul className="mt-5 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {shortcuts.map(({ key, to, modal, Icon }) => {
                  const inner = (
                    <>
                      <Icon size={18} aria-hidden="true" className="shrink-0 text-[#E4B968]" />
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-cream-fixed">{t(`connectWithUs.${key}.label`)}</span>
                        <span className="block text-xs leading-snug text-cream-fixed/55">{t(`connectWithUs.${key}.description`)}</span>
                      </span>
                      <ArrowRight size={15} aria-hidden="true" className="shrink-0 text-cream-fixed/40 transition-transform group-hover:translate-x-0.5" />
                    </>
                  );
                  const cls = "group flex w-full items-center gap-4 rounded-2xl border border-cream-fixed/12 p-4 text-left transition-colors hover:border-cream-fixed/35 hover:bg-cream-fixed/5";
                  return (
                    <li key={key}>
                      {modal ? <button type="button" onClick={() => setContactOpen(true)} className={cls}>{inner}</button> : <Link to={to} className={cls}>{inner}</Link>}
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>
          </>
        )}
      </main>
      {ready && <Footer />}

      {/* Panneau de demande (service créé depuis l'admin et sans page dédiée) : monté seulement à l'ouverture, car il lit
          l'URL courante (useSearchParams), ce qui empêcherait le rendu statique de la page. */}
      {panel && (
        <Suspense fallback={null}>
          <ServiceRequestPanel open onClose={() => setPanel(null)} serviceKey={panel.key} name={panel.name} description={panel.description} soon={panel.soon} />
        </Suspense>
      )}
      {contactOpen && <ContactModal onClose={() => setContactOpen(false)} context={c.join.contactContext} />}
    </div>
  );
}
