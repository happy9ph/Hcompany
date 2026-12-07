"use client";
// /h/translate — composition « Les langues du réseau » : ouverture sombre avec la photo d'interprétation déjà présente,
// les quatre langues en très grand avec leur phrase d'accueil, interprétation / traduction en colonnes.
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import NavBar from "@/port/components/layout/NavBar.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import BackLink from "@/port/components/ui/BackLink.jsx";
import { Link } from "@/port/router.jsx";
import { iconFor } from "@/port/data/serviceIcons.js";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { DISPLAY_L, H2, pad, rd } from "@/components/redesign/shared.jsx";
import { Closing, FaqSection, PartnerBand, PrimaryCta, Related, RequestPanel, SecondaryCta, StatusPill } from "./common.jsx";

const LANG_CODE = { Français: "fr", English: "en", Kiswahili: "sw", Bemba: "bem" };

export default function TranslatePage({ h }) {
  const { page, theme, ui, soon } = h;
  const { t } = useLanguage();
  const languages = page.languages || [];
  const highlights = page.highlights || [];

  return (
    <div className="min-h-screen bg-cream text-ink">
      <NavBar onDark />
      <main>
        {/* ── Ouverture sombre + photo ──────────────────────────────── */}
        <section id="haut" className="relative overflow-hidden px-5 sm:px-6 pt-28 sm:pt-36 pb-16 sm:pb-24 text-cream-fixed" style={{ background: `linear-gradient(150deg, ${theme.from}, ${theme.to} 65%)` }}>
          <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <BackLink to="/infos#explorer" className="mb-10 inline-flex w-fit items-center gap-1.5 text-sm text-cream-fixed/70 hover:text-cream-fixed"><ArrowLeft size={14} aria-hidden="true" />{ui.backToServices}</BackLink>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold" style={{ color: theme.accent }}>{page.category}</span>
                <StatusPill soon={soon} ui={ui} />
              </div>
              <h1 className="mt-6 font-display" style={DISPLAY_L}>{page.name}</h1>
              <p className="mt-5 font-display italic text-2xl sm:text-3xl" style={{ color: theme.accent }}>{page.tagline}</p>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream-fixed/80">{page.lead}</p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <PrimaryCta page={page} onOpen={h.openPanel} className="inline-flex items-center justify-center gap-2 rounded-full bg-cream-fixed px-8 py-4 text-base font-medium text-ink-fixed transition-opacity hover:opacity-90" />
                <SecondaryCta page={page} className="inline-flex items-center justify-center gap-2 rounded-full border border-cream-fixed/30 px-8 py-4 text-base font-medium text-cream-fixed transition-colors hover:bg-cream-fixed/10" />
              </div>
            </div>
            <figure className="relative mx-auto w-full max-w-md overflow-hidden rounded-[2rem] bg-black/20">
              <img src="/images/interpretation.jpg" alt="" width={792} height={881} decoding="async" className="block aspect-[4/5] w-full object-cover object-[center_25%]" />
              <ul className="absolute inset-x-4 bottom-4 flex flex-wrap gap-1.5">
                {languages.map((l) => <li key={l.name} className="rounded-full bg-cream-fixed/90 px-3 py-1 text-xs font-semibold text-ink-fixed">{l.name}</li>)}
              </ul>
            </figure>
          </div>
          <dl className="mx-auto mt-16 grid max-w-content gap-6 border-t border-cream-fixed/15 pt-8 sm:grid-cols-3">
            {(page.facts || []).map((f) => (
              <div key={f.l}>
                <dt className="sr-only">{f.l}</dt>
                <dd className="font-display text-2xl">{f.v}</dd>
                <dd className="mt-1 text-sm text-cream-fixed/60">{f.l}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ── Les langues, en très grand (aperçu) ───────────────────── */}
        <section id="apercu" className={`${rd.anchor} bg-surface px-5 sm:px-6 py-24 sm:py-36`}>
          <div className="mx-auto max-w-content">
            <div className={`${rd.reveal} max-w-3xl`}>
              <h2 className={`${H2} text-ink`}>{page.showcaseTitle}</h2>
              <p className="mt-5 text-lg leading-relaxed text-ink-soft">{page.showcaseLead}</p>
            </div>
            <ul className="mt-14 border-t border-line">
              {languages.map((l, i) => (
                <li key={l.name} className={`${rd.reveal} grid gap-3 border-b border-line py-8 sm:py-10 md:grid-cols-[auto_1fr_1.2fr] md:items-baseline md:gap-10`}>
                  <span className="font-display text-lg text-ink-faint">{pad(i + 1)}</span>
                  <span className="font-display text-5xl sm:text-7xl leading-none text-ink">{l.name}</span>
                  <span lang={LANG_CODE[l.name]} className={`${rd.sway} font-display italic text-xl sm:text-2xl`} style={{ color: theme.from }}>« {l.sample} »</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Ce que couvre le service : deux grands + deux petits ──── */}
        <section id="atouts" className={`${rd.anchor} bg-cream px-5 sm:px-6 py-24 sm:py-32`}>
          <div className="mx-auto max-w-content">
            <h2 className={`${rd.reveal} ${H2} max-w-4xl italic text-ink`}>{page.highlightsTitle}</h2>
            <div className="mt-14 grid gap-4 md:grid-cols-2">
              {highlights.map((it, i) => {
                const Icon = iconFor(it.icon);
                const big = i < 2;
                return (
                  <div key={it.title} className={`${rd.reveal} rounded-3xl p-8 sm:p-10 ${big ? "text-cream-fixed md:min-h-[20rem]" : "bg-surface"} flex flex-col`} style={big ? { background: i === 0 ? theme.from : theme.to } : undefined}>
                    <Icon size={28} aria-hidden="true" style={{ color: big ? theme.accent : theme.from }} />
                    <h3 className={`mt-auto pt-10 font-display ${big ? "text-4xl" : "text-2xl text-ink"}`}>{it.title}</h3>
                    <p className={`mt-3 max-w-md leading-relaxed ${big ? "text-cream-fixed/75" : "text-ink-soft"}`}>{it.text}</p>
                  </div>
                );
              })}
            </div>
            {/* Page « Interprétation » existante, citée par la FAQ du service. */}
            <Link to="/interpretation" className="mt-8 inline-flex items-center gap-1.5 font-medium text-coffee hover:underline underline-offset-4">
              {t("interpretation.detailCta")}<ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>

        {/* ── Étapes ────────────────────────────────────────────────── */}
        <section id="etapes" className={`${rd.anchor} bg-surface px-5 sm:px-6 py-24 sm:py-32`}>
          <div className="mx-auto max-w-content">
            <h2 className={`${rd.reveal} ${H2} text-ink`}>{page.stepsTitle}</h2>
            <ol className="mt-14 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {(page.steps || []).map((st, i) => (
                <li key={st.title} className={`${rd.reveal} border-t-2 pt-6`} style={{ borderColor: theme.from }}>
                  <span className="font-display italic text-5xl leading-none" style={{ color: theme.from }}>{i + 1}</span>
                  <h3 className="mt-5 font-display text-2xl text-ink">{st.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <PartnerBand h={h} className="bg-surface pb-24" />
        <FaqSection h={h} className="bg-cream" />
        <Closing h={h} />
        <Related h={h} />
      </main>
      <Footer />
      <RequestPanel h={h} />
    </div>
  );
}
