"use client";
// /h/logement — composition « Le séjour » : ouverture en deux colonnes avec mosaïque visuelle, garanties en premier,
// types de logement en catalogue horizontal, étapes à côté d'un titre fixe, bandeau dédié aux hôtes.
import { ArrowLeft, ArrowRight, ShieldCheck } from "lucide-react";
import NavBar from "@/port/components/layout/NavBar.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import BackLink from "@/port/components/ui/BackLink.jsx";
import ServicePhoto from "@/port/components/art/ServicePhoto.jsx";
import { Link } from "@/port/router.jsx";
import { iconFor } from "@/port/data/serviceIcons.js";
import { DISPLAY_L, H2, Kicker, pad, rd } from "@/components/redesign/shared.jsx";
import { Closing, FaqSection, PartnerBand, PrimaryCta, Related, RequestPanel, SecondaryCta, StatusPill } from "./common.jsx";

export default function LogementPage({ h }) {
  const { page, theme, ui, soon } = h;
  const stays = page.stays || [];

  return (
    <div className="min-h-screen bg-cream text-ink">
      <NavBar />
      <main>
        {/* ── Ouverture : texte + mosaïque ──────────────────────────── */}
        <section id="haut" className="bg-surface px-5 sm:px-6 pt-28 sm:pt-36 pb-16 sm:pb-24">
          <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[1fr_1.05fr] lg:items-center">
            <div>
              <BackLink to="/infos#explorer" className="mb-8 inline-flex w-fit items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft size={14} aria-hidden="true" />{ui.backToServices}</BackLink>
              <div className="flex flex-wrap items-center gap-3">
                <Kicker color={theme.from}>{page.category}</Kicker>
                <StatusPill soon={soon} ui={ui} dark={false} />
              </div>
              <h1 className="mt-5 font-display text-ink" style={DISPLAY_L}>{page.name}</h1>
              <p className="mt-5 font-display italic text-2xl sm:text-3xl text-ink-soft">{page.tagline}</p>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-soft">{page.lead}</p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <PrimaryCta page={page} onOpen={h.openPanel} className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-base font-medium text-cream transition-colors hover:bg-coffee-dark" />
                <SecondaryCta page={page} className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/20 px-8 py-4 text-base font-medium text-ink transition-colors hover:border-ink/50" />
              </div>
            </div>

            {/* Mosaïque : visuel du service (photo officielle dès qu'elle est ajoutée) + deux tuiles « types de logement ». */}
            <div className="grid grid-cols-2 grid-rows-[11rem_11rem] sm:grid-rows-[15rem_15rem] gap-3 sm:gap-4">
              <div className="relative row-span-2 overflow-hidden rounded-[1.75rem]" style={{ background: theme.to }}>
                <ServicePhoto name={h.key} className="absolute inset-0 h-full w-full" />
              </div>
              {stays.slice(0, 2).map((st, i) => {
                const Icon = iconFor(st.icon);
                return (
                  <div key={st.title} className="flex flex-col justify-between rounded-[1.75rem] p-5 sm:p-6" style={i === 0 ? { background: theme.from, color: "#FFF8EE" } : { background: `${theme.accent}55` }}>
                    <Icon size={24} aria-hidden="true" />
                    <span>
                      <span className="block text-xs font-semibold uppercase tracking-wider opacity-70">{st.tag}</span>
                      <span className="mt-1 block font-display text-xl sm:text-2xl leading-tight">{st.title}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Garanties (faits existants) ───────────────────────────── */}
        <section aria-label={page.highlightsTitle} className="bg-surface px-5 sm:px-6 pb-20 sm:pb-28">
          <ul className="mx-auto grid max-w-content gap-4 md:grid-cols-3">
            {(page.facts || []).map((f) => (
              <li key={f.l} className={`${rd.reveal} flex items-start gap-4 rounded-3xl bg-cream p-6 sm:p-8`}>
                <ShieldCheck size={22} aria-hidden="true" className="mt-1 shrink-0" style={{ color: theme.from }} />
                <span>
                  <span className="block font-display text-2xl text-ink">{f.v}</span>
                  <span className="mt-1 block text-sm leading-relaxed text-ink-soft">{f.l}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* ── Types de logement : catalogue horizontal ──────────────── */}
        <section id="apercu" className={`${rd.anchor} bg-cream px-5 sm:px-6 py-24 sm:py-32`}>
          <div className="mx-auto max-w-content">
            <div className={`${rd.reveal} flex flex-col gap-4 md:flex-row md:items-end md:justify-between`}>
              <div className="max-w-2xl">
                <h2 className={`${H2} text-ink`}>{page.showcaseTitle}</h2>
                <p className="mt-5 text-lg leading-relaxed text-ink-soft">{page.showcaseLead}</p>
              </div>
            </div>
            <ul className={`${rd.rail} -mx-5 mt-14 flex gap-4 overflow-x-auto px-5 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-4`}>
              {stays.map((st, i) => {
                const Icon = iconFor(st.icon);
                return (
                  <li key={st.title} className={`${rd.reveal} w-[78%] shrink-0 sm:w-auto`}>
                    <div className="flex h-full flex-col rounded-3xl bg-surface p-7">
                      <span className="flex items-center justify-between">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl text-cream-fixed" style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}><Icon size={22} aria-hidden="true" /></span>
                        <span className="font-display text-3xl text-ink/15">{pad(i + 1)}</span>
                      </span>
                      <span className="mt-10 w-fit rounded-full bg-latte-soft px-3 py-1 text-xs font-semibold text-coffee-dark">{st.tag}</span>
                      <h3 className="mt-4 font-display text-2xl text-ink">{st.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-ink-soft">{st.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── Atouts : liste éditoriale ─────────────────────────────── */}
        <section id="atouts" className={`${rd.anchor} bg-surface px-5 sm:px-6 py-24 sm:py-32`}>
          <div className="mx-auto max-w-content">
            <h2 className={`${rd.reveal} ${H2} max-w-4xl italic text-ink`}>{page.highlightsTitle}</h2>
            <ul className="mt-14 grid gap-x-16 md:grid-cols-2">
              {(page.highlights || []).map((it) => {
                const Icon = iconFor(it.icon);
                return (
                  <li key={it.title} className={`${rd.reveal} flex gap-5 border-t border-line py-8`}>
                    <Icon size={24} aria-hidden="true" className="mt-1 shrink-0" style={{ color: theme.from }} />
                    <span>
                      <span className="block font-display text-2xl text-ink">{it.title}</span>
                      <span className="mt-2 block leading-relaxed text-ink-soft">{it.text}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* ── Étapes : titre fixe + liste ───────────────────────────── */}
        <section id="etapes" className={`${rd.anchor} bg-cream px-5 sm:px-6 py-24 sm:py-32`}>
          <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="lg:sticky lg:top-28 h-fit">
              <h2 className={`${H2} text-ink`}>{page.stepsTitle}</h2>
            </div>
            <ol className="space-y-4">
              {(page.steps || []).map((st, i) => (
                <li key={st.title} className={`${rd.reveal} flex gap-6 rounded-3xl bg-surface p-7 sm:p-9`}>
                  <span className="font-display italic text-5xl leading-none" style={{ color: theme.from }}>{i + 1}</span>
                  <span>
                    <span className="block font-display text-2xl text-ink">{st.title}</span>
                    <span className="mt-2 block leading-relaxed text-ink-soft">{st.text}</span>
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* ── Bandeau hôtes (CTA secondaire existant) ───────────────── */}
        {page.secondaryTo && (
          <section className="bg-cream px-5 sm:px-6 pb-24 sm:pb-32">
            <div className={`${rd.reveal} mx-auto flex max-w-content flex-col gap-6 rounded-3xl p-8 sm:p-12 text-cream-fixed md:flex-row md:items-center md:justify-between`} style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}>
              <p className="max-w-xl font-display text-3xl sm:text-5xl leading-tight">{page.secondaryCta}</p>
              <Link to={page.secondaryTo} aria-label={page.secondaryCta} className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-cream-fixed text-ink-fixed transition-transform hover:translate-x-1"><ArrowRight size={22} aria-hidden="true" /></Link>
            </div>
          </section>
        )}

        <PartnerBand h={h} className="bg-cream pb-24" />
        <FaqSection h={h} />
        <Closing h={h} />
        <Related h={h} />
      </main>
      <Footer />
      <RequestPanel h={h} />
    </div>
  );
}
