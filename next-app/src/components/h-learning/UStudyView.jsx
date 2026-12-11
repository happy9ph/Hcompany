"use client";
// /partenaires/u-study (et /fr, /en) : U-Study, l'application de H-Learning. Refonte de décembre 2026, même langage que
// le hub /formations. Textes et chiffres : traductions existantes (companies.ustudy.*, faq.partner.ustudy) et
// learningUi.js (bloc ustudy). La page du port (UstudyPage.jsx) reste intacte. Les badges de téléchargement gardent leur
// lien actuel (« # ») : aucun lien de magasin n'est inventé.
import { ArrowRight, ArrowUpRight, Bell, ChevronRight, Home, LineChart, Play, Search, Smartphone, User } from "lucide-react";
import { Link } from "@/port/router.jsx";
import StoreBadges from "@/port/components/ui/StoreBadges.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useLearningUi } from "@/port/components/learning/Shared.jsx";
import { useCourses } from "@/port/data/courses.js";
import { PARTNER_META, findPartnerBySlug, getPartnerContent } from "@/port/data/partners.js";
import { CourseTile, Faq, Head, Kicker, LCover, LearnFrame, Photo, btnGhost, btnPrimary, l, useLearnCopy, x } from "./LearnKit.jsx";
import { InPersonPanel } from "./HubView.jsx";
import { PHOTOS } from "../afrique-photos.js";

// Photo de chaque partenaire (même choix que PartnerView).
const ART = { lukondo: "bus", confismila: "kitchen", "h-learning": "ground", "u-study": "phone" };

// Écran du téléphone : l'accueil de l'application, avec les vrais cours du catalogue.
function PhoneScreen({ courses, ui }) {
  const [first, ...rest] = courses;
  return (
    <div className={`${l.phone} mx-auto w-[17.5rem] sm:w-[20.5rem]`}>
      <div className={`${l.phoneScreen} relative`}>
        <div className="flex justify-center"><span className={l.notch} /></div>
        <div className="px-5 pb-4 pt-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 font-display text-lg text-ink"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-ink text-xs text-cream">U</span>U-Study</span>
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface text-ink-soft ring-1 ring-line"><Bell size={14} aria-hidden="true" /></span>
          </div>
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-surface px-3 py-2.5 text-xs text-ink-faint ring-1 ring-line"><Search size={13} aria-hidden="true" />{ui.brand}</div>
          {first && (
            <div className="mt-4 overflow-hidden rounded-2xl bg-surface ring-1 ring-line">
              <LCover course={first} play className="aspect-[16/9] w-full" />
              <div className="p-3">
                <p className="truncate text-[0.8rem] font-semibold text-ink">{first.title}</p>
                <span className="mt-2 block h-1 overflow-hidden rounded-full bg-latte-soft"><span className={`${l.grow} block h-full w-1/2 rounded-full bg-coffee`} /></span>
              </div>
            </div>
          )}
          <ul className="mt-3 space-y-2">
            {rest.slice(0, 3).map((co) => (
              <li key={co.id} className="flex items-center gap-3 rounded-xl bg-surface p-2 ring-1 ring-line">
                <LCover course={co} className="h-9 w-12 shrink-0 rounded-lg" tag={false} />
                <span className="min-w-0 flex-1 truncate text-[0.72rem] font-medium text-ink">{co.title}</span>
                <Play size={11} aria-hidden="true" className="mr-1 text-ink-faint" />
              </li>
            ))}
          </ul>
        </div>
        <div className="flex items-center justify-around border-t border-line bg-surface px-4 py-3 text-ink-faint">
          <Home size={17} aria-hidden="true" className="text-coffee" /><Search size={17} aria-hidden="true" /><LineChart size={17} aria-hidden="true" /><User size={17} aria-hidden="true" />
        </div>
      </div>
    </div>
  );
}

export default function UStudyView() {
  const { t } = useLanguage();
  const ui = useLearningUi();
  const c = useLearnCopy();
  const { status, courses } = useCourses();
  const meta = findPartnerBySlug("u-study");
  const content = getPartnerContent(t, meta);
  usePageMeta({ title: meta.name, description: content.text });
  const faqRaw = t("faq.partner.ustudy");
  const faq = Array.isArray(faqRaw) ? faqRaw : [];
  const others = PARTNER_META.filter((p) => p.slug !== meta.slug);
  const links = [["application", c.nav.app], ["cours", c.nav.courses], ...(faq.length ? [["faq", c.nav.faq]] : [])];

  return (
    <LearnFrame links={links} cta={ui.ustudy.download} onCta={() => document.getElementById("telecharger")?.scrollIntoView({ behavior: "smooth", block: "center" })} backTo="/infos#partenaires" backLabel={t("partners.heading")} revealKey={status}>
      {/* ── Ouverture : l'application ── */}
      <section className="relative overflow-hidden px-5 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-36">
        <span aria-hidden="true" className={`${x.heroBg} pointer-events-none absolute inset-0`} />
        <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[40rem]`} />
        <div className="relative mx-auto grid max-w-content items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10">
          <div>
            <nav aria-label="Fil d'Ariane" className={`${x.fadeUp} flex items-center gap-1.5 text-sm text-ink-faint`}>
              <Link to="/infos" className="hover:text-ink">{c.home}</Link><ChevronRight size={14} aria-hidden="true" />
              <Link to="/infos#partenaires" className="hover:text-ink">{t("partners.heading")}</Link><ChevronRight size={14} aria-hidden="true" />
              <span aria-current="page" className="text-ink-soft">{meta.name}</span>
            </nav>
            <div className={`${x.fadeUp} mt-7 flex flex-wrap items-center gap-2.5`} style={{ "--d": "60ms" }}>
              <span className="inline-flex items-center gap-2 rounded-full bg-surface py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink ring-1 ring-line">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-cream"><Smartphone size={14} aria-hidden="true" /></span>{ui.ustudy.eyebrow}
              </span>
            </div>
            <h1 className={`${x.fadeUp} mt-6 font-display text-ink`} style={{ "--d": "120ms", fontSize: "clamp(3.2rem, 1.8rem + 5vw, 6.5rem)", lineHeight: 0.95, letterSpacing: "-0.035em" }}>{meta.name}</h1>
            <p className={`${x.fadeUp} mt-5 text-xl font-semibold tracking-tight text-coffee`} style={{ "--d": "180ms" }}>{content.role}</p>
            <p className={`${x.fadeUp} mt-5 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl`} style={{ "--d": "240ms" }}>{content.text}</p>
            <div id="telecharger" className={`${x.fadeUp} ${l.anchor} mt-9 max-w-md rounded-[1.6rem] bg-surface p-5 shadow-[0_30px_70px_-45px_rgba(17,27,39,0.55)] ring-1 ring-line`} style={{ "--d": "320ms" }}>
              <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-ink"><span aria-hidden="true" className={`relative h-1.5 w-1.5 rounded-full bg-emerald-500 text-emerald-500 ${x.pulse}`} />{t("companies.ustudy.available")}</p>
              <StoreBadges to="#" />
            </div>
            <div className={`${x.fadeUp} mt-6 flex flex-col gap-3 sm:flex-row`} style={{ "--d": "400ms" }}>
              <Link to="/formations" className={btnPrimary}>{ui.ustudy.seeAll}<ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
              <Link to="/infos#rejoindre" className={btnGhost}>{t("partners.workWith")} {meta.name}<ArrowUpRight size={16} aria-hidden="true" /></Link>
            </div>
          </div>

          <div className={`${x.phoneIn} relative py-6`}>
            <span aria-hidden="true" className={`${x.arc} absolute inset-x-0 bottom-0 mx-auto h-[70%] w-[110%] -translate-x-[5%]`} />
            <span aria-hidden="true" className={`${x.ring} absolute bottom-0 left-1/2 h-[62%] w-[88%] -translate-x-1/2`} />
            <span aria-hidden="true" className={`${x.ring} absolute bottom-0 left-1/2 h-[44%] w-[62%] -translate-x-1/2`} />
            <div className={`${x.float} relative`}><PhoneScreen courses={courses} ui={ui} /></div>
            {content.stats.slice(0, 2).map((st, i) => (
              <div key={st.label} className={`${x.pop} ${i ? x.floatSlow : x.float} absolute hidden rounded-2xl bg-surface/90 px-4 py-3 shadow-[0_24px_50px_-24px_rgba(17,27,39,0.5)] ring-1 ring-line backdrop-blur-xl sm:block ${i ? "bottom-16 right-0 lg:-right-2" : "left-0 top-16 lg:-left-4"}`} style={{ "--d": `${1000 + i * 200}ms` }}>
                <p className="font-display text-2xl leading-none text-ink">{st.value}</p>
                <p className="mt-1 max-w-[9rem] text-xs leading-snug text-ink-soft">{st.label}</p>
              </div>
            ))}
          </div>
        </div>

        <dl className={`${x.fadeUp} relative mx-auto mt-16 grid max-w-content grid-cols-3 gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:mt-20`} style={{ "--d": "600ms" }}>
          {content.stats.map((st) => (
            <div key={st.label} className="flex flex-col-reverse bg-surface px-4 py-6 sm:px-8">
              <dt className="mt-1 text-xs text-ink-soft sm:text-sm">{st.label}</dt>
              <dd className="break-words font-display text-xl text-ink sm:text-4xl">{st.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Présentation de l'application ── */}
      <section id="application" className={`${l.anchor} bg-surface px-5 py-24 sm:px-6 sm:py-32`}>
        <div className="mx-auto grid max-w-content items-center gap-14 lg:grid-cols-[0.9fr_1.1fr] lg:gap-20">
          <figure className={`${x.show} relative order-2 lg:order-1`}>
            <span aria-hidden="true" className="absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--sl-glow),transparent)]" />
            <Photo k="campus" className="aspect-[4/5] w-full rounded-[2rem] shadow-[0_60px_120px_-60px_rgba(17,27,39,0.6)] ring-1 ring-line" />
            <figcaption className={`${x.float} absolute -bottom-6 right-6 flex items-center gap-3 rounded-2xl bg-surface/90 p-4 shadow-[0_30px_60px_-30px_rgba(17,27,39,0.5)] ring-1 ring-line backdrop-blur-xl`}>
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-ink text-cream"><Smartphone size={18} aria-hidden="true" /></span>
              <span className="text-sm font-semibold text-ink">{c.stores}</span>
            </figcaption>
          </figure>
          <div className="order-1 lg:order-2">
            <div className={x.show}>
              <Kicker>{ui.ustudy.presentation}</Kicker>
              <p className="mt-6 font-display text-ink" style={{ fontSize: "clamp(1.6rem, 1.1rem + 1.5vw, 2.5rem)", lineHeight: 1.22, letterSpacing: "-0.01em" }}>{content.longText}</p>
            </div>
            <ol className="mt-10 space-y-3">
              {content.highlights.map((hl, i) => (
                <li key={hl} style={{ "--d": `${i * 90}ms` }} className={`${x.show} ${x.lift} flex items-start gap-5 rounded-3xl bg-cream p-6 ring-1 ring-line sm:p-7`}>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-ink font-display text-cream">{String(i + 1).padStart(2, "0")}</span>
                  <span className="pt-1.5 text-lg font-medium leading-snug text-ink">{hl}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Les cours H-Learning ── */}
      <section id="cours" className={`${l.anchor} bg-cream px-5 py-24 sm:px-6 sm:py-32`}>
        <div className="mx-auto max-w-content">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <Head kicker={ui.ustudy.partOf} title={ui.ustudy.catalogTitle} lead={ui.ustudy.catalogLead} />
            <Link to="/formations" className={`${x.show} inline-flex items-center gap-1.5 text-sm font-semibold text-coffee`}>{ui.ustudy.seeAll}<ArrowRight size={15} aria-hidden="true" /></Link>
          </div>
          {status === "loading" ? (
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-3xl bg-surface ring-1 ring-line" />)}</div>
          ) : (
            <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{courses.slice(0, 6).map((co, i) => <li key={co.id}><CourseTile course={co} i={i} /></li>)}</ul>
          )}
        </div>
      </section>

      <div className="bg-cream pb-10"><InPersonPanel /></div>

      {faq.length > 0 && <Faq kicker={t("faq.eyebrow")} title={`${meta.name} : ${String(t("faq.heading")).toLowerCase()}`} items={faq} />}

      {/* ── Autres partenaires ── */}
      <section className="border-t border-line bg-cream px-5 py-24 sm:px-6 sm:py-28">
        <div className="mx-auto max-w-content">
          <div className={`${x.show} flex flex-wrap items-end justify-between gap-4`}>
            <div>
              <Kicker>{t("partners.heading")}</Kicker>
              <h2 className="mt-5 font-display text-3xl text-ink sm:text-5xl">{t("partners.otherPartners")}</h2>
            </div>
            <Link to="/infos#partenaires" className="group inline-flex items-center gap-1.5 text-sm font-semibold text-coffee">{t("partners.heading")}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
          </div>
          <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {others.map((p, i) => {
              const pc = getPartnerContent(t, p);
              const pa = PHOTOS[ART[p.slug]];
              return (
                <li key={p.slug} style={{ "--d": `${i * 80}ms` }} className={x.show}>
                  <Link to={`/partenaires/${p.slug}`} className="group flex h-full flex-col overflow-hidden rounded-3xl bg-surface ring-1 ring-line transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_30px_60px_-36px_rgba(17,27,39,0.45)]">
                    {pa && <span className="block overflow-hidden"><img src={pa.src} alt="" width={pa.w} height={pa.h} style={{ objectPosition: pa.pos }} loading="lazy" decoding="async" className="aspect-[16/10] w-full object-cover transition-transform duration-700 group-hover:scale-105" /></span>}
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
    </LearnFrame>
  );
}
