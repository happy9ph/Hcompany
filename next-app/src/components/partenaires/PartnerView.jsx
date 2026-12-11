"use client";
// Pages partenaires (/partenaires/lukondo, /partenaires/confismila, /partenaires/u-study et leurs versions /fr, /en),
// refonte v4 de décembre 2026 : même langage visuel que /infos v4 et les pages /h, avec une illustration originale
// (photo libre prise en Afrique, voir components/afrique-photos.js) pour chaque partenaire.
// Isolation : src/port n'est pas modifié. Textes, chiffres et FAQ viennent tels quels des traductions et de
// src/port/data/partners.js ; aucune donnée nouvelle.
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronRight, Mail, Plus } from "lucide-react";
import { Link, Navigate, useParams } from "@/port/router.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import StoreBadges from "@/port/components/ui/StoreBadges.jsx";
import ContactModal from "@/port/components/sections/ContactModal.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import { useLearningUi } from "@/port/components/learning/Shared.jsx";
import { PARTNER_META, findPartnerBySlug, getPartnerContent } from "@/port/data/partners.js";
import { SERVICE_PAGES, getServicePage, servicePath } from "@/port/data/hServicePages.js";
import HNav from "../h-services/HNav.jsx";
import { CourseGrid } from "../h-services/HShowcases.jsx";
import { SERVICE_ICONS } from "../h-services/HServiceView.jsx";
import { PARTNER_COPY } from "./copy.js";
import x from "../infos/infos.module.css";
import { PHOTOS } from "../afrique-photos.js";

// Partenaires qui exploitent déjà un service ouvert au public : bouton « Contacter » (comme l'ancienne page).
const CONTACTABLE = ["lukondo", "confismila"];
// Illustration de chaque partenaire.
const ART = { lukondo: "bus", confismila: "kitchen", "h-learning": "ground", "u-study": "phone" };
// Services H-Company opérés avec ce partenaire (champ `partner` de hServicePages.js ; U-Study prolonge H-Learning).
const servicesOf = (meta) => meta.slug === "u-study" ? ["h_learning"] : Object.keys(SERVICE_PAGES).filter((k) => SERVICE_PAGES[k].partner === meta.key);
const pad = (n) => String(n).padStart(2, "0");

function Kicker({ children, className = "" }) {
  return <p className={className}><span className="inline-flex items-center gap-2 rounded-full bg-latte-soft px-3.5 py-1.5 text-sm font-semibold text-coffee-dark"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span></p>;
}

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

export default function PartnerView({ slug: fixedSlug }) {
  const params = useParams();
  const slug = fixedSlug || params?.slug;
  const { t, lang } = useLanguage();
  const { effective } = useTheme();
  const c = PARTNER_COPY[lang] || PARTNER_COPY.fr;
  const lui = useLearningUi();
  const [contactOpen, setContactOpen] = useState(false);
  const root = useRef(null);
  const meta = findPartnerBySlug(slug);
  const content = meta ? getPartnerContent(t, meta) : null;
  usePageMeta(meta ? { title: meta.name, description: content.text } : null);
  useReveal(root, [slug, lang]);

  if (!meta) return <Navigate to="/infos#partenaires" replace />;

  const contactable = CONTACTABLE.includes(meta.slug);
  const isApp = meta.slug === "u-study";
  const art = ART[meta.slug];
  const services = servicesOf(meta);
  const faqRaw = t(`faq.partner.${meta.key}`);
  const faq = Array.isArray(faqRaw) ? faqRaw : [];
  const others = PARTNER_META.filter((p) => p.slug !== meta.slug);
  const openContact = () => setContactOpen(true);
  const navLinks = [
    ["apropos", c.nav.about],
    ...(services.length ? [["services", c.nav.services]] : []),
    ...(faq.length ? [["faq", c.nav.faq]] : []),
  ];

  return (
    <div id="top" ref={root} className={`${effective === "dark" ? x.slateDark : x.slate} min-h-screen bg-cream text-ink`}>
      <HNav links={navLinks} cta={contactable ? `${t("partners.contactThis")} ${meta.name}` : c.join} ctaTo={contactable ? null : "/infos#rejoindre"} onCta={openContact}
        menuLabel={c.menu} closeLabel={c.close} servicesLabel={c.allPartners} backTo="/infos#partenaires" />

      <main>
        {/* ── Ouverture : identité du partenaire à gauche, illustration à droite ── */}
        <section className="relative overflow-hidden px-5 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-36">
          <span aria-hidden="true" className={`${x.heroBg} pointer-events-none absolute inset-0`} />
          <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[38rem]`} />
          <div className="relative mx-auto grid max-w-content items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div>
              <nav aria-label="Fil d'Ariane" className={`${x.fadeUp} flex items-center gap-1.5 text-sm text-ink-faint`}>
                <Link to="/infos" className="hover:text-ink">{c.home}</Link><ChevronRight size={14} aria-hidden="true" />
                <Link to="/infos#partenaires" className="hover:text-ink">{c.partners}</Link><ChevronRight size={14} aria-hidden="true" />
                <span aria-current="page" className="text-ink-soft">{meta.name}</span>
              </nav>
              <div className={`${x.fadeUp} mt-7 flex items-center gap-3`} style={{ "--d": "60ms" }}>
                <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink font-display text-xl text-cream">{meta.initial}</span>
                <span className="text-sm font-semibold text-coffee">{content.role}</span>
              </div>
              <h1 className={`${x.fadeUp} mt-6 font-display text-ink`} style={{ "--d": "120ms", fontSize: "clamp(3rem, 1.8rem + 4.6vw, 6rem)", lineHeight: 0.98, letterSpacing: "-0.03em" }}>{meta.name}</h1>
              <p className={`${x.fadeUp} mt-6 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl`} style={{ "--d": "220ms" }}>{content.text}</p>
              <div className={`${x.fadeUp} mt-9 flex flex-col gap-3 sm:flex-row`} style={{ "--d": "320ms" }}>
                {contactable ? (
                  <button type="button" onClick={openContact} className="group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-base font-medium text-cream shadow-[0_18px_40px_-18px_rgba(17,27,39,0.7)] transition-colors hover:bg-coffee-dark">
                    <Mail size={17} aria-hidden="true" />{t("partners.contactThis")} {meta.name}
                  </button>
                ) : services[0] ? (
                  <Link to={servicePath(services[0])} className="group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-base font-medium text-cream shadow-[0_18px_40px_-18px_rgba(17,27,39,0.7)] transition-colors hover:bg-coffee-dark">
                    {getServicePage(services[0], lang).name}<ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
                  </Link>
                ) : null}
                <Link to="/infos#rejoindre" className="inline-flex items-center justify-center gap-2 rounded-full bg-surface px-7 py-4 text-base font-medium text-ink ring-1 ring-line transition-colors hover:ring-coffee/40">
                  {t("partners.workWith")} {meta.name}<ArrowUpRight size={17} aria-hidden="true" />
                </Link>
              </div>
              {isApp && (
                <div className={`${x.fadeUp} mt-8 max-w-md rounded-2xl bg-surface p-5 ring-1 ring-line`} style={{ "--d": "400ms" }}>
                  <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-emerald-500" />{t("companies.ustudy.available")}</p>
                  <StoreBadges to="#" />
                </div>
              )}
            </div>

            <div className={`${x.phoneIn} relative`}>
              <span aria-hidden="true" className="absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--sl-glow),transparent)]" />
              {art && (
                <figure className="overflow-hidden rounded-[2rem] shadow-[0_60px_120px_-60px_rgba(17,27,39,0.6)] ring-1 ring-line">
                  <img src={PHOTOS[art].src} alt={c.illus[art]} width={PHOTOS[art].w} height={PHOTOS[art].h} decoding="async" style={{ objectPosition: PHOTOS[art].pos }} className="aspect-[4/3] w-full object-cover" />
                </figure>
              )}
            </div>
          </div>

          {/* Repères déjà publiés pour ce partenaire */}
          <dl className={`${x.fadeUp} relative mx-auto mt-16 grid max-w-content grid-cols-3 gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:mt-20`} style={{ "--d": "500ms" }}>
            {content.stats.map((st) => (
              <div key={st.label} className="flex flex-col-reverse bg-surface px-4 py-6 sm:px-8">
                <dt className="mt-1 text-xs text-ink-soft sm:text-sm">{st.label}</dt>
                <dd className="break-words font-display text-xl text-ink sm:text-4xl">{st.value}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ── À propos : texte long à gauche, fonctionnement à droite ── */}
        <section id="apropos" className="scroll-mt-24 bg-surface px-5 py-24 sm:px-6 sm:py-36">
          <div className="mx-auto grid max-w-content gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-20">
            <div className="lg:sticky lg:top-32 lg:self-start">
              <Kicker className={x.show}>{c.aboutKicker}</Kicker>
              <p className={`${x.show} mt-6 font-display text-ink`} style={{ "--d": "80ms", fontSize: "clamp(1.6rem, 1.1rem + 1.6vw, 2.6rem)", lineHeight: 1.22, letterSpacing: "-0.01em" }}>{content.longText}</p>
            </div>
            <div>
              <h2 className={`${x.show} text-sm font-semibold text-ink-faint`}>{t("partners.howItWorks")}</h2>
              <ol className="mt-5 space-y-3">
                {content.highlights.map((hl, i) => (
                  <li key={hl} style={{ "--d": `${i * 90}ms` }} className={`${x.show} ${x.lift} flex items-start gap-5 rounded-3xl bg-cream p-6 ring-1 ring-line sm:p-7`}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-cream">{pad(i + 1)}</span>
                    <span className="pt-1.5 text-lg font-medium leading-snug text-ink">{hl}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ── Services du réseau opérés avec ce partenaire ── */}
        {services.length > 0 && (
          <section id="services" className="scroll-mt-24 bg-cream px-5 py-24 sm:px-6 sm:py-32">
            <div className="mx-auto max-w-content">
              <div className={`${x.show} max-w-3xl`}>
                <Kicker>{c.servicesKicker}</Kicker>
                <h2 className="mt-5 font-display text-[2.4rem] leading-[1.04] tracking-[-0.02em] text-ink sm:text-6xl">{c.servicesTitle(meta.name)}</h2>
              </div>
              <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {services.map((k, i) => {
                  const p = getServicePage(k, lang);
                  const Icon = SERVICE_ICONS[k];
                  return (
                    <li key={k} style={{ "--d": `${i * 80}ms` }} className={x.show}>
                      <Link to={servicePath(k)} className="group flex h-full flex-col rounded-3xl bg-surface p-7 ring-1 ring-line transition-all duration-300 hover:-translate-y-1 hover:ring-coffee/30 hover:shadow-[0_30px_60px_-36px_rgba(17,27,39,0.45)]">
                        <span className="flex items-start justify-between">
                          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-latte-soft text-coffee transition-colors group-hover:bg-ink group-hover:text-cream">{Icon && <Icon size={22} strokeWidth={1.75} aria-hidden="true" />}</span>
                          <ArrowUpRight size={20} aria-hidden="true" className="text-ink-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                        </span>
                        <span className="mt-8 block text-xl font-semibold tracking-tight text-ink">{p.name}</span>
                        <span className="mt-2 block leading-relaxed text-ink-soft">{p.tagline}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {isApp && (
                <div className="mt-20">
                  <div className={`${x.show} max-w-3xl`}>
                    <Kicker>{lui.ustudy.partOf}</Kicker>
                    <h3 className="mt-5 font-display text-3xl leading-tight text-ink sm:text-5xl">{lui.ustudy.catalogTitle}</h3>
                    <p className="mt-4 text-lg leading-relaxed text-ink-soft">{lui.ustudy.catalogLead}</p>
                  </div>
                  <CourseGrid page={{ cta: lui.ustudy.seeAll }} c={c.courses} />
                </div>
              )}
            </div>
          </section>
        )}

        {/* ── Questions ── */}
        {faq.length > 0 && (
          <section id="faq" className="scroll-mt-24 bg-surface px-5 py-24 sm:px-6 sm:py-36">
            <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
              <div className="lg:sticky lg:top-32 lg:self-start">
                <Kicker className={x.show}>{t("faq.eyebrow")}</Kicker>
                <h2 className={`${x.show} mt-5 font-display text-[2.4rem] leading-[1.04] tracking-[-0.02em] text-ink sm:text-6xl`} style={{ "--d": "80ms" }}>{meta.name} : {String(t("faq.heading")).toLowerCase()}</h2>
              </div>
              <div className="space-y-3">
                {faq.map((f, i) => (
                  <details key={f.q} style={{ "--d": `${i * 70}ms` }} className={`${x.faq} ${x.show} group rounded-2xl bg-cream px-6 ring-1 ring-line transition-colors open:bg-surface open:shadow-[0_24px_50px_-34px_rgba(17,27,39,0.45)]`} open={i === 0}>
                    <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-base font-semibold text-ink sm:text-lg">
                      {f.q}
                      <span className={`${x.sign} flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-coffee-dark ring-1 ring-line group-open:bg-ink group-open:text-cream`} aria-hidden="true"><Plus size={15} /></span>
                    </summary>
                    <p className="pb-6 pr-12 leading-relaxed text-ink-soft">{f.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* ── Autres partenaires + rejoindre le réseau ── */}
        <section className="border-t border-line bg-cream px-5 py-24 sm:px-6 sm:py-32">
          <div className="mx-auto max-w-content">
            <div className={`${x.show} flex flex-wrap items-end justify-between gap-4`}>
              <div>
                <Kicker>{t("partners.heading")}</Kicker>
                <h2 className="mt-5 font-display text-3xl text-ink sm:text-5xl">{t("partners.otherPartners")}</h2>
              </div>
              <Link to="/infos#partenaires" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-coffee">{c.allPartners}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
            </div>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {others.map((p, i) => {
                const pc = getPartnerContent(t, p);
                const pa = ART[p.slug];
                return (
                  <li key={p.slug} style={{ "--d": `${i * 80}ms` }} className={x.show}>
                    <Link to={`/partenaires/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-3xl bg-surface ring-1 ring-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-36px_rgba(17,27,39,0.45)]">
                      {pa && <span className="block overflow-hidden"><img src={PHOTOS[pa].src} alt="" width={PHOTOS[pa].w} height={PHOTOS[pa].h} style={{ objectPosition: PHOTOS[pa].pos }} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></span>}
                      <span className="flex flex-1 flex-col p-6">
                        <span className="font-display text-2xl text-ink">{p.name}</span>
                        <span className="mt-1 text-sm leading-relaxed text-ink-soft">{pc.role}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
              <li className={x.show} style={{ "--d": `${others.length * 80}ms` }}>
                <Link to="/infos#rejoindre" className="group flex h-full flex-col justify-between rounded-3xl border border-dashed border-ink/20 p-6 transition-colors hover:border-ink/50">
                  <span>
                    <span className="block font-display text-2xl text-ink">{t("partners.yourCompany")}</span>
                    <span className="mt-2 block text-sm leading-relaxed text-ink-soft">{t("partners.joinText")}</span>
                  </span>
                  <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-coffee">{t("partners.becomePartner")}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>
                </Link>
              </li>
            </ul>
          </div>
        </section>
      </main>
      <Footer />
      {contactOpen && <ContactModal onClose={() => setContactOpen(false)} context={`${t("partners.contactThis")} ${meta.name}`} />}
    </div>
  );
}
