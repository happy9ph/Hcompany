"use client";
// /h/transport-bus (et l'alias /h/bus) — composition « Le corridor » : la route RDC ⇄ Zambie est le sujet de la page.
import { ArrowLeft, ArrowRight, Bus } from "lucide-react";
import NavBar from "@/port/components/layout/NavBar.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import BackLink from "@/port/components/ui/BackLink.jsx";
import { Link } from "@/port/router.jsx";
import { iconFor } from "@/port/data/serviceIcons.js";
import { DISPLAY_XL, H2, Kicker, pad, rd } from "@/components/redesign/shared.jsx";
import { Closing, FaqSection, PartnerBand, PrimaryCta, Related, RequestPanel, SecondaryCta, StatusPill } from "./common.jsx";

export default function TransportPage({ h }) {
  const { page, theme, ui, soon } = h;
  const routes = page.routes || [];
  const first = routes[0];
  // Villes du corridor, dans l'ordre où elles apparaissent dans les itinéraires existants.
  const cities = [...new Set(routes.flatMap((r) => [r.from, r.to]))];

  return (
    <div className="min-h-screen bg-cream text-ink">
      <NavBar onDark />
      <main>
        {/* ── Ouverture plein cadre ─────────────────────────────────── */}
        <section id="haut" className="relative overflow-hidden px-5 sm:px-6 pt-32 sm:pt-40 pb-20 sm:pb-28 text-cream-fixed" style={{ background: `linear-gradient(160deg, ${theme.from}, ${theme.to} 70%)` }}>
          <div className="relative mx-auto grid max-w-content gap-14 lg:grid-cols-[1.25fr_1fr] lg:items-end">
            <div>
              <BackLink to="/infos#explorer" className="mb-10 inline-flex w-fit items-center gap-1.5 text-sm text-cream-fixed/70 hover:text-cream-fixed"><ArrowLeft size={14} aria-hidden="true" />{ui.backToServices}</BackLink>
              <div className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-semibold" style={{ color: theme.accent }}>{page.category}</span>
                <StatusPill soon={soon} ui={ui} />
              </div>
              <h1 className="mt-6 font-display" style={DISPLAY_XL}>{page.name}</h1>
              <p className="mt-6 font-display italic text-2xl sm:text-3xl" style={{ color: theme.accent }}>{page.tagline}</p>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream-fixed/80">{page.lead}</p>
              <div className="mt-10 flex flex-col sm:flex-row gap-4">
                <PrimaryCta page={page} onOpen={h.openPanel} className="inline-flex items-center justify-center gap-2 rounded-full bg-cream-fixed px-8 py-4 text-base font-medium text-ink-fixed transition-opacity hover:opacity-90" />
                <SecondaryCta page={page} className="inline-flex items-center justify-center gap-2 rounded-full border border-cream-fixed/30 px-8 py-4 text-base font-medium text-cream-fixed transition-colors hover:bg-cream-fixed/10" />
              </div>
            </div>

            {/* Carte « billet » : un itinéraire réel du réseau, mène à la recherche. */}
            {first && (
              <Link to={page.ctaTo || "/transport"} className="group block rounded-[1.75rem] bg-cream-fixed p-6 sm:p-8 text-ink-fixed shadow-[0_40px_80px_-40px_rgba(0,0,0,0.6)]">
                <span className="text-xs font-semibold uppercase tracking-wider text-ink-fixed/55">{page.showcaseTitle}</span>
                <span className="mt-6 flex items-center gap-4">
                  <span className="min-w-0 flex-1 font-display text-lg sm:text-3xl leading-tight">{first.from}</span>
                  <span aria-hidden="true" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-cream-fixed" style={{ background: theme.from }}><Bus size={18} /></span>
                  <span className="min-w-0 flex-1 text-right font-display text-lg sm:text-3xl leading-tight">{first.to}</span>
                </span>
                <span className="mt-6 flex items-center justify-between border-t border-dashed border-ink-fixed/20 pt-5 text-sm">
                  <span className="rounded-full bg-ink-fixed/5 px-3 py-1 font-medium">{first.tag}</span>
                  <span className="inline-flex items-center gap-1.5 font-semibold">{page.cta}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></span>
                </span>
              </Link>
            )}
          </div>

          <dl className="relative mx-auto mt-16 sm:mt-20 grid max-w-content gap-px overflow-hidden rounded-2xl bg-cream-fixed/10 sm:grid-cols-3">
            {(page.facts || []).map((f) => (
              <div key={f.l} className="bg-black/20 px-6 py-5">
                <dt className="sr-only">{f.l}</dt>
                <dd className="font-display text-2xl">{f.v}</dd>
                <dd className="mt-1 text-sm text-cream-fixed/60">{f.l}</dd>
              </div>
            ))}
          </dl>
        </section>

        {/* ── Le corridor : villes et liaisons (aperçu) ─────────────── */}
        <section id="apercu" className={`${rd.anchor} bg-surface px-5 sm:px-6 py-24 sm:py-36`}>
          <div className="mx-auto max-w-content">
            <div className={`${rd.reveal} max-w-3xl`}>
              <Kicker>{page.category}</Kicker>
              <h2 className={`${H2} mt-5 text-ink`}>{page.showcaseTitle}</h2>
              <p className="mt-6 max-w-2xl text-lg leading-relaxed text-ink-soft">{page.showcaseLead}</p>
            </div>

            <div className={`${rd.rail} ${rd.reveal} -mx-5 mt-16 overflow-x-auto px-5 sm:mx-0 sm:px-0`}>
              <ol className="relative flex min-w-max items-start gap-0 sm:min-w-0 sm:justify-between" aria-label={page.showcaseTitle}>
                <span aria-hidden="true" className={`${rd.corridorLine} absolute left-6 right-6 top-[1.35rem] h-0.5 text-coffee-light`} />
                {cities.map((c) => (
                  <li key={c} className="relative flex w-32 sm:w-auto flex-col items-center text-center">
                    <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-surface ring-2 ring-coffee"><span className="h-3 w-3 rounded-full bg-coffee" /></span>
                    <span className="mt-4 font-display text-xl sm:text-2xl text-ink">{c}</span>
                  </li>
                ))}
              </ol>
            </div>

            <ul className="mt-16 border-t border-line">
              {routes.map((r) => (
                <li key={`${r.from}-${r.to}`} className={`${rd.reveal} grid grid-cols-[1fr_auto_1fr] items-center gap-4 border-b border-line py-6 sm:grid-cols-[1fr_auto_1fr_auto] sm:gap-8`}>
                  <span className="font-display text-2xl sm:text-4xl text-ink">{r.from}</span>
                  <ArrowRight size={20} aria-hidden="true" className="text-coffee" />
                  <span className="font-display text-2xl sm:text-4xl text-ink">{r.to}</span>
                  <span className="col-span-3 w-fit rounded-full bg-latte-soft px-3 py-1 text-xs font-semibold text-coffee-dark sm:col-span-1">{r.tag}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* ── Atouts ─────────────────────────────────────────────────── */}
        <section id="atouts" className={`${rd.anchor} bg-cream px-5 sm:px-6 py-24 sm:py-36`}>
          <div className="mx-auto max-w-content">
            <h2 className={`${rd.reveal} ${H2} max-w-4xl italic text-ink`}>{page.highlightsTitle}</h2>
            <div className="mt-16 grid gap-px overflow-hidden rounded-3xl bg-line sm:grid-cols-2">
              {(page.highlights || []).map((it) => {
                const Icon = iconFor(it.icon);
                return (
                  <div key={it.title} className={`${rd.reveal} bg-surface p-8 sm:p-12`}>
                    <Icon size={28} aria-hidden="true" className="text-coffee" />
                    <h3 className="mt-8 font-display text-2xl sm:text-3xl text-ink">{it.title}</h3>
                    <p className="mt-3 max-w-md leading-relaxed text-ink-soft">{it.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ── Étapes : frise sur fond sombre ────────────────────────── */}
        <section id="etapes" className={`${rd.anchor} bg-ink-fixed px-5 sm:px-6 py-24 sm:py-36 text-cream-fixed`}>
          <div className="mx-auto max-w-content">
            <h2 className={`${rd.reveal} ${H2} text-center`}>{page.stepsTitle}</h2>
            <ol className="relative mt-16 sm:mt-20 grid gap-12 md:grid-cols-4 md:gap-8">
              <span aria-hidden="true" className="absolute left-0 right-0 top-[1.4rem] hidden h-px bg-cream-fixed/15 md:block" />
              {(page.steps || []).map((st, i) => (
                <li key={st.title} className={`${rd.reveal} relative`}>
                  <span className="relative flex h-11 w-11 items-center justify-center rounded-full font-display text-lg text-ink-fixed" style={{ background: theme.accent }}>{pad(i + 1)}</span>
                  <h3 className="mt-6 font-display text-2xl">{st.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-cream-fixed/65">{st.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <PartnerBand h={h} className="bg-cream pt-24 sm:pt-32" />
        <FaqSection h={h} className="bg-cream" />
        <Closing h={h} />
        <Related h={h} />
      </main>
      <Footer />
      <RequestPanel h={h} />
    </div>
  );
}
