"use client";
// /h/learning — composition « L'école ouverte » : ouverture centrée très typographique, deux parcours jumeaux
// (en ligne gratuit / présentiel), catalogue en grille type plateforme vidéo, parcours en chemin numéroté.
import { ArrowLeft, ArrowRight, Play } from "lucide-react";
import NavBar from "@/port/components/layout/NavBar.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import BackLink from "@/port/components/ui/BackLink.jsx";
import { TradeArt } from "@/port/components/art/ServiceArt.jsx";
import { Link } from "@/port/router.jsx";
import { iconFor } from "@/port/data/serviceIcons.js";
import { useCourses } from "@/port/data/courses.js";
import { DISPLAY_XL, H2, Kicker, pad, rd } from "@/components/redesign/shared.jsx";
import { Closing, FaqSection, PartnerBand, PrimaryCta, Related, RequestPanel, SecondaryCta, StatusPill } from "./common.jsx";

// Même correspondance titre → illustration que la vitrine des cours du port.
function tradeFor(title) {
  const t = (title || "").toLowerCase();
  if (/cyber|sécurit|securit/.test(t)) return "security";
  if (/mobile|flutter|dév|dev|web|code/.test(t)) return "dev";
  if (/design|interface|ui|ux/.test(t)) return "design";
  if (/gestion|projet|it|infra/.test(t)) return "infra";
  return "support";
}

export default function LearningPage({ h }) {
  const { page, theme, ui, soon } = h;
  const { status, courses } = useCourses();
  const highlights = page.highlights || [];
  const facts = page.facts || [];
  // Les deux parcours : les deux premiers atouts existants (vidéos gratuites / formateur en présentiel).
  const paths = [
    { fact: facts[0], item: highlights[0], to: page.ctaTo || "/formations", label: page.cta, dark: true },
    { fact: facts[1], item: highlights[1], to: page.secondaryCtaTo || "/formations/inscription", label: page.steps?.[2]?.title, dark: false },
  ].filter((p) => p.item);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <NavBar />
      <main>
        {/* ── Ouverture centrée ─────────────────────────────────────── */}
        <section id="haut" className="bg-surface px-5 sm:px-6 pt-32 sm:pt-40 pb-20 sm:pb-28 text-center">
          <BackLink to="/infos#explorer" className="mx-auto mb-10 inline-flex w-fit items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft size={14} aria-hidden="true" />{ui.backToServices}</BackLink>
          <div className="flex items-center justify-center gap-3">
            <Kicker color={theme.from}>{page.name} · {page.category}</Kicker>
            <StatusPill soon={soon} ui={ui} dark={false} />
          </div>
          <h1 className="mx-auto mt-6 max-w-6xl font-display text-ink" style={DISPLAY_XL}>{page.tagline}</h1>
          <p className="mx-auto mt-8 max-w-2xl text-lg sm:text-[1.3rem] leading-relaxed text-ink-soft">{page.lead}</p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <PrimaryCta page={page} onOpen={h.openPanel} className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-8 py-4 text-base font-medium text-cream transition-colors hover:bg-coffee-dark" />
            <SecondaryCta page={page} className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/20 px-8 py-4 text-base font-medium text-ink transition-colors hover:border-ink/50" />
          </div>
          <ul className="mt-12 flex flex-wrap justify-center gap-2">
            {facts.map((f) => <li key={f.l} className="rounded-full bg-cream px-4 py-2 text-sm text-ink-soft"><strong className="font-semibold text-ink">{f.v}</strong> · {f.l}</li>)}
          </ul>
        </section>

        {/* ── Deux parcours jumeaux ─────────────────────────────────── */}
        <section aria-label={page.highlightsTitle} className="bg-surface px-5 sm:px-6 pb-24 sm:pb-32">
          <div className="mx-auto grid max-w-content gap-4 lg:grid-cols-2">
            {paths.map(({ fact, item, to, label, dark }) => {
              const Icon = iconFor(item.icon);
              return (
                <Link key={item.title} to={to} className={`${rd.reveal} group flex min-h-[24rem] flex-col rounded-[2rem] p-8 sm:p-12 ${dark ? "text-cream-fixed" : "bg-cream text-ink"}`} style={dark ? { background: `linear-gradient(150deg, ${theme.from}, ${theme.to})` } : undefined}>
                  <span className="flex items-center justify-between">
                    <Icon size={30} aria-hidden="true" style={{ color: dark ? theme.accent : theme.from }} />
                    {fact && <span className={`rounded-full px-3 py-1 text-xs font-semibold ${dark ? "bg-cream-fixed/15" : "bg-latte-soft text-coffee-dark"}`}>{fact.v}</span>}
                  </span>
                  <span className="mt-auto pt-16 block font-display text-4xl sm:text-5xl leading-[1.05]">{item.title}</span>
                  <span className={`mt-4 block max-w-md leading-relaxed ${dark ? "text-cream-fixed/75" : "text-ink-soft"}`}>{item.text}</span>
                  {label && <span className="mt-8 inline-flex items-center gap-2 text-sm font-semibold">{label}<ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>}
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── Catalogue (aperçu) ────────────────────────────────────── */}
        <section id="apercu" className={`${rd.anchor} bg-cream px-5 sm:px-6 py-24 sm:py-32`}>
          <div className="mx-auto max-w-content">
            <div className={`${rd.reveal} flex flex-col gap-6 md:flex-row md:items-end md:justify-between`}>
              <div className="max-w-2xl">
                <h2 className={`${H2} text-ink`}>{page.showcaseTitle}</h2>
                <p className="mt-5 text-lg leading-relaxed text-ink-soft">{page.showcaseLead}</p>
              </div>
              {page.ctaTo && <Link to={page.ctaTo} className="inline-flex w-fit items-center gap-1.5 font-medium text-coffee hover:underline underline-offset-4">{page.cta}<ArrowRight size={16} aria-hidden="true" /></Link>}
            </div>
            {status === "loading" ? (
              <p className="mt-12 text-sm text-ink-soft">{ui.coursesLoading}</p>
            ) : (
              <ul className="mt-14 grid gap-x-5 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                {courses.slice(0, 6).map((c) => (
                  <li key={c.id} className={rd.reveal}>
                    <Link to={`/formations/${c.id}`} className="group block">
                      <span className="relative block aspect-video overflow-hidden rounded-2xl bg-ink-fixed">
                        <TradeArt name={tradeFor(c.title)} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105" />
                        <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center">
                          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-cream-fixed/90 text-ink-fixed transition-transform group-hover:scale-110"><Play size={20} fill="currentColor" /></span>
                        </span>
                        {c.level && <span className="absolute left-3 top-3 rounded-full bg-cream-fixed/90 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wider text-ink-fixed">{c.level}</span>}
                      </span>
                      <span className="mt-4 block font-display text-xl text-ink group-hover:text-coffee-dark">{c.title}</span>
                      <span className="mt-1.5 block text-sm leading-relaxed text-ink-soft line-clamp-2">{c.text || c.description}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        {/* ── Atouts restants ───────────────────────────────────────── */}
        <section id="atouts" className={`${rd.anchor} bg-surface px-5 sm:px-6 py-24 sm:py-32`}>
          <div className="mx-auto max-w-content">
            <h2 className={`${rd.reveal} ${H2} text-center italic text-ink`}>{page.highlightsTitle}</h2>
            <ul className="mt-14 grid gap-4 md:grid-cols-2">
              {highlights.slice(2).map((it) => {
                const Icon = iconFor(it.icon);
                return (
                  <li key={it.title} className={`${rd.reveal} flex items-start gap-5 rounded-3xl bg-cream p-7 sm:p-9`}>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-cream-fixed" style={{ background: theme.from }}><Icon size={22} aria-hidden="true" /></span>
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

        {/* ── Parcours : chemin numéroté sur fond sombre ────────────── */}
        <section id="etapes" className={`${rd.anchor} bg-ink-fixed px-5 sm:px-6 py-24 sm:py-32 text-cream-fixed`}>
          <div className="mx-auto max-w-content">
            <h2 className={`${rd.reveal} ${H2}`}>{page.stepsTitle}</h2>
            <ol className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {(page.steps || []).map((st, i) => (
                <li key={st.title} className={`${rd.reveal} rounded-3xl bg-cream-fixed/[0.06] p-7`}>
                  <span className="font-display text-5xl leading-none" style={{ color: theme.accent }}>{pad(i + 1)}</span>
                  <h3 className="mt-8 font-display text-2xl">{st.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-cream-fixed/65">{st.text}</p>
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
