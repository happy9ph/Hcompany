"use client";
// /formations (et /fr, /en) et /partenaires/h-learning : le hub H-Learning, refonte de décembre 2026.
// Reprend le contenu de la page du port (LearningHub.jsx, inchangée) : recherche, catégories, rails de cours,
// fonctionnement, bouquets, présentiel et FAQ, avec les textes de learningUi.js. Données : useCourses / usePlans.
// La section « certificat » de l'ancienne page n'est pas reprise : ses chiffres et sa mention de correction par IA
// ne sont pas sourcés (même règle que pour /infos).
import { useMemo, useState } from "react";
import { ArrowRight, Check, GraduationCap, LineChart, Play, PlayCircle, Search, Sparkles, Users2, X } from "lucide-react";
import { Link } from "@/port/router.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { useLearningUi } from "@/port/components/learning/Shared.jsx";
import { CurrencySelect, useCurrencyChoice, useMoney } from "@/port/components/learning/Pricing.jsx";
import { useCourses } from "@/port/data/courses.js";
import { usePlans } from "@/port/data/plans.js";
import { CourseTile, Faq, Head, HeroPhoto, Kicker, LCover, LearnFrame, Photo, btnGhost, btnPrimary, l, useLearnCopy, x } from "./LearnKit.jsx";

const STEP_ICONS = [PlayCircle, LineChart, GraduationCap];

// Carte d'aperçu du hero : un cours « en lecture », sa progression et les cours suivants (vrais titres du catalogue).
function PlayerCard({ courses, c }) {
  const [first, ...rest] = courses;
  if (!first) return <div className="aspect-[4/5] rounded-[2rem] bg-surface/70 ring-1 ring-line" />;
  return (
    <div className="relative">
      <div className="overflow-hidden rounded-[2rem] bg-surface/90 p-3 shadow-[0_60px_120px_-60px_rgba(17,27,39,0.6)] ring-1 ring-line backdrop-blur-xl">
        <div className="relative overflow-hidden rounded-[1.4rem]">
          <LCover course={first} big play className="aspect-video w-full" />
        </div>
        <div className="px-3 pb-2 pt-5">
          <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-coffee">
            <span className={`${l.eq} flex h-3 items-end gap-[2px]`} aria-hidden="true"><span className="h-3 w-[3px] rounded bg-current" /><span className="h-3 w-[3px] rounded bg-current" /><span className="h-3 w-[3px] rounded bg-current" /></span>
            {c.nowPlaying}
          </p>
          <p className="mt-2 text-lg font-semibold leading-snug text-ink">{first.title}</p>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-latte-soft"><span className={`${l.grow} block h-full w-[38%] rounded-full bg-coffee`} /></div>
          <p className="mt-5 text-xs font-semibold uppercase tracking-wider text-ink-faint">{c.upNext}</p>
          <ul className="mt-2 divide-y divide-line">
            {rest.slice(0, 3).map((co) => (
              <li key={co.id} className="flex items-center gap-3 py-2.5">
                <LCover course={co} className="h-10 w-14 shrink-0 rounded-lg" tag={false} />
                <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{co.title}</span>
                <Play size={13} aria-hidden="true" className="text-ink-faint" />
              </li>
            ))}
          </ul>
        </div>
      </div>
      <span className={`${x.pop} absolute -left-5 top-10 hidden items-center gap-2 rounded-2xl bg-surface px-4 py-3 text-sm font-semibold text-ink shadow-[0_24px_50px_-24px_rgba(17,27,39,0.5)] ring-1 ring-line sm:flex`} style={{ "--d": "1100ms" }}>
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#E3F4EA] text-[#1F6B43]"><Check size={16} aria-hidden="true" /></span>{c.free}
      </span>
    </div>
  );
}

function Rail({ title, sub, list }) {
  if (!list.length) return null;
  return (
    <div className="mt-14">
      <div className={`${x.show} flex items-end justify-between gap-4`}>
        <div>
          <h3 className="text-2xl font-semibold tracking-tight text-ink">{title}</h3>
          {sub && <p className="mt-1 text-ink-soft">{sub}</p>}
        </div>
      </div>
      <div className={`${l.rail} -mx-5 mt-6 flex gap-4 overflow-x-auto px-5 pb-4 sm:-mx-6 sm:px-6`}>
        {list.map((co, i) => <div key={co.id} className="w-[280px] shrink-0 sm:w-[320px]"><CourseTile course={co} i={i} /></div>)}
      </div>
    </div>
  );
}

function PlansBlock({ ui, c }) {
  const { status, plans, currencies, pivot } = usePlans();
  const { currency, choose } = useCurrencyChoice(currencies, pivot);
  const money = useMoney(currency);
  if (status !== "ready" || !plans.length) return null;
  return (
    <section id="bouquets" className={`${l.anchor} bg-cream px-5 py-24 sm:px-6 sm:py-32`}>
      <div className="mx-auto max-w-content">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Head kicker={ui.hero.plansEyebrow} title={ui.plans.title} lead={ui.plans.lead} />
          <div className={x.show}><CurrencySelect currencies={currencies} value={currency?.code} onChange={choose} label={ui.plans.currency} /></div>
        </div>
        <ul className="mt-14 grid gap-4 lg:grid-cols-3">
          {plans.map((p, i) => {
            const dark = p.highlight;
            return (
              <li key={p.code} style={{ "--d": `${i * 90}ms` }} className={x.show}>
                <Link to={p.per_seat ? "/formations/bouquets?plan=equipe#equipe" : `/formations/bouquets#${p.code}`}
                  className={`group relative flex h-full flex-col overflow-hidden rounded-[2rem] p-8 transition-all duration-500 hover:-translate-y-1.5 ${dark ? `${l.night} shadow-[0_40px_80px_-40px_rgba(17,27,39,0.8)]` : "bg-surface ring-1 ring-line hover:shadow-[0_34px_70px_-40px_rgba(17,27,39,0.45)]"}`}>
                  {dark && <span className="absolute right-6 top-6 rounded-full bg-white/12 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-white/90 ring-1 ring-white/15">{ui.plans.popular}</span>}
                  <span className={`flex h-12 w-12 items-center justify-center rounded-2xl ${dark ? "bg-white/10 text-white" : "bg-latte-soft text-coffee"}`}>
                    {p.audience === "team" ? <Users2 size={22} aria-hidden="true" /> : p.audience === "pro" ? <Sparkles size={22} aria-hidden="true" /> : <GraduationCap size={22} aria-hidden="true" />}
                  </span>
                  <span className="mt-8 font-display text-3xl">{p.name}</span>
                  {p.tagline && <span className={`mt-2 text-sm leading-relaxed ${dark ? "text-white/70" : "text-ink-soft"}`}>{p.tagline}</span>}
                  <span className={`mt-8 text-sm ${dark ? "text-white/60" : "text-ink-faint"}`}>{c.priceFrom}</span>
                  <span className="mt-1 flex items-baseline gap-2">
                    <span className="font-display text-4xl tracking-tight sm:text-5xl">{money(p.price_monthly)}</span>
                    <span className={`text-sm ${dark ? "text-white/60" : "text-ink-faint"}`}>{p.per_seat ? ui.plans.perSeatMonth : ui.plans.perMonth}</span>
                  </span>
                  <span className={`mt-auto inline-flex items-center gap-1.5 pt-10 text-sm font-semibold ${dark ? "text-white" : "text-coffee"}`}>{p.per_seat ? ui.plans.teamChoose : ui.plans.choose}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>
                </Link>
              </li>
            );
          })}
        </ul>
        <Link to="/formations/bouquets" className={`${x.show} mt-8 inline-flex items-center gap-2 text-sm font-semibold text-coffee`}>{ui.hero.plansAll}<ArrowRight size={15} aria-hidden="true" /></Link>
      </div>
    </section>
  );
}

/** Bandeau présentiel : grand panneau nuit avec photo d'une classe. Réutilisé par la fiche cours et U-Study. */
export function InPersonPanel({ courseId }) {
  const ui = useLearningUi().inPerson;
  const to = courseId ? `/formations/inscription?cours=${courseId}` : "/formations/inscription";
  return (
    <section id="presentiel" className={`${l.anchor} px-3 py-6 sm:px-6`}>
      <div className={`${l.night} ${x.show} relative mx-auto grid max-w-[84rem] overflow-hidden rounded-[2.2rem] lg:grid-cols-[1.05fr_0.95fr]`}>
        <div className="relative z-10 p-8 sm:p-14 lg:py-20">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-semibold text-white/90 ring-1 ring-white/15"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{ui.eyebrow}</p>
          <h2 className="mt-6 font-display text-[2.3rem] leading-[1.04] tracking-[-0.02em] sm:text-[3.2rem]">{ui.title}</h2>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/70">{ui.text}</p>
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {ui.points.map((p) => (
              <li key={p} className="flex items-center gap-3 text-[0.95rem] text-white/90">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/10 ring-1 ring-white/15"><Check size={14} aria-hidden="true" /></span>{p}
              </li>
            ))}
          </ul>
          <div className="mt-10 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link to={to} className="group inline-flex items-center justify-center gap-2 rounded-full bg-white px-7 py-4 text-base font-medium text-[#111B27] transition-transform hover:scale-[1.02]">{ui.cta}<ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
            <Link to="/formations/bouquets" className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-base font-medium text-white ring-1 ring-white/25 transition-colors hover:bg-white/10">{ui.plans}</Link>
            <Link to="/formations/bouquets?plan=equipe#equipe" className="inline-flex items-center justify-center gap-2 rounded-full px-7 py-4 text-base font-medium text-white ring-1 ring-white/25 transition-colors hover:bg-white/10"><Users2 size={16} aria-hidden="true" />{ui.team}</Link>
          </div>
        </div>
        <div className="relative min-h-[18rem] lg:min-h-0">
          <Photo k="classroom" className={`${l.photoFadeL} absolute inset-0 h-full w-full`} />
        </div>
      </div>
    </section>
  );
}

export default function HubView() {
  const ui = useLearningUi();
  const c = useLearnCopy();
  const { status, courses, offline } = useCourses();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  usePageMeta({ title: ui.brand, description: ui.hero.lead });

  const categories = useMemo(() => [...new Set(courses.map((co) => co.category).filter(Boolean))], [courses]);
  const needle = q.trim().toLowerCase();
  const shown = courses.filter((co) => (cat === "all" || co.category === cat) && (!needle || `${co.title} ${co.category} ${co.description || ""}`.toLowerCase().includes(needle)));
  const filtering = !!needle || cat !== "all";
  const free = shown.filter((co) => !co.members_only);
  const exclusive = shown.filter((co) => co.members_only);
  const featured = !filtering ? free[0] || shown[0] : null;
  const words = ui.hero.title.split(" ");

  const links = [["catalogue", c.nav.catalogue], ["methode", c.nav.method], ["bouquets", c.nav.plans], ["presentiel", c.nav.inPerson], ["faq", c.nav.faq]];

  return (
    <LearnFrame links={links} cta={ui.hero.ctaRegister} ctaTo="/formations/inscription" backTo="/infos#explorer" backLabel={c.allServices} revealKey={status}>
      {/* ── Ouverture ── */}
      <section className="relative overflow-hidden px-5 pb-16 pt-28 sm:px-6 sm:pb-24 sm:pt-36">
        <HeroPhoto k="code" />
        <span aria-hidden="true" className={`${x.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[38rem]`} />
        <div className="relative mx-auto grid max-w-content items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">
          <div>
            <div className={`${x.fadeUp} flex flex-wrap items-center gap-2.5`}>
              <span className="inline-flex items-center gap-2 rounded-full bg-surface py-1.5 pl-1.5 pr-3.5 text-sm font-semibold text-ink ring-1 ring-line">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-cream"><GraduationCap size={14} aria-hidden="true" /></span>{ui.brand}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E3F4EA] px-3 py-1.5 text-xs font-semibold text-[#1F6B43]"><span aria-hidden="true" className={`relative h-1.5 w-1.5 rounded-full bg-current ${x.pulse}`} />{ui.hero.facts[0].v} {ui.hero.facts[0].l}</span>
            </div>
            <h1 className="mt-7 font-display text-ink" style={{ fontSize: "clamp(2.7rem, 1.5rem + 4vw, 5.3rem)", lineHeight: 1, letterSpacing: "-0.03em" }}>
              {words.map((w, i) => <span key={i}><span className={x.word} style={{ "--i": i }}>{w}</span>{i < words.length - 1 ? " " : ""}</span>)}
            </h1>
            <p className={`${x.fadeUp} mt-7 max-w-xl text-lg leading-relaxed text-ink-soft sm:text-xl`} style={{ "--d": "320ms" }}>{ui.hero.lead}</p>

            <form role="search" onSubmit={(e) => { e.preventDefault(); document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" }); }}
              className={`${x.fadeUp} mt-9 flex max-w-xl items-center gap-2 rounded-full bg-surface p-2 pl-5 shadow-[0_24px_60px_-34px_rgba(17,27,39,0.55)] ring-1 ring-line focus-within:ring-2 focus-within:ring-coffee/40`} style={{ "--d": "400ms" }}>
              <Search size={19} aria-hidden="true" className="shrink-0 text-ink-faint" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={c.search} aria-label={c.searchLabel}
                className="min-w-0 flex-1 !border-0 bg-transparent py-2 text-base text-ink !shadow-none !ring-0 outline-none placeholder:text-ink-faint" />
              {q && <button type="button" onClick={() => setQ("")} aria-label={c.close} className="flex h-9 w-9 items-center justify-center rounded-full text-ink-faint hover:bg-latte-soft hover:text-ink"><X size={16} aria-hidden="true" /></button>}
              <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark"><Play size={13} fill="currentColor" aria-hidden="true" /><span className="hidden sm:inline">{ui.hero.ctaWatch}</span></button>
            </form>
            <div className={`${x.fadeUp} mt-5 flex flex-wrap gap-2`} style={{ "--d": "480ms" }}>
              {categories.slice(0, 5).map((k) => (
                <button key={k} type="button" onClick={() => { setCat(k); document.getElementById("catalogue")?.scrollIntoView({ behavior: "smooth" }); }}
                  className="rounded-full bg-surface/70 px-3.5 py-1.5 text-sm font-medium text-ink-soft ring-1 ring-line backdrop-blur transition-colors hover:text-ink hover:ring-coffee/40">{k}</button>
              ))}
            </div>
          </div>
          <div className={`${x.phoneIn} relative mx-auto w-full max-w-md lg:max-w-none`}>
            <span aria-hidden="true" className="absolute -inset-10 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--sl-glow),transparent)]" />
            <div className={x.float}><PlayerCard courses={courses} c={c} /></div>
          </div>
        </div>

        <dl className={`${x.fadeUp} relative mx-auto mt-16 grid max-w-content gap-px overflow-hidden rounded-3xl bg-line ring-1 ring-line sm:mt-20 sm:grid-cols-3`} style={{ "--d": "600ms" }}>
          {ui.hero.facts.map((f) => (
            <div key={f.l} className="flex flex-col-reverse bg-surface px-6 py-6 sm:px-8">
              <dt className="mt-1 text-sm text-ink-soft">{f.l}</dt>
              <dd className="font-display text-2xl text-ink sm:text-[1.9rem]">{f.v}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* ── Catalogue ── */}
      <section id="catalogue" className={`${l.anchor} bg-surface px-5 py-24 sm:px-6 sm:py-32`}>
        <div className="mx-auto max-w-content">
          <Head kicker={ui.catalog.eyebrow} title={c.catalogueTitle} lead={c.catalogueLead} />
          {categories.length > 0 && (
            <div className={`${x.show} ${l.rail} -mx-5 mt-10 flex gap-2 overflow-x-auto px-5 sm:mx-0 sm:flex-wrap sm:px-0`} role="tablist" aria-label={ui.catalog.eyebrow}>
              {["all", ...categories].map((k) => (
                <button key={k} type="button" role="tab" aria-selected={cat === k} onClick={() => setCat(k)}
                  className={`shrink-0 rounded-full px-4 py-2.5 text-sm font-semibold transition-all ${cat === k ? "bg-ink text-cream shadow-[0_12px_30px_-14px_rgba(17,27,39,0.7)]" : "bg-cream text-ink-soft ring-1 ring-line hover:text-ink hover:ring-coffee/40"}`}>
                  {k === "all" ? ui.catalog.all : k}
                </button>
              ))}
            </div>
          )}

          {status === "loading" ? (
            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="aspect-[4/5] animate-pulse rounded-3xl bg-cream ring-1 ring-line" />)}</div>
          ) : shown.length === 0 ? (
            <p className="mt-12 rounded-3xl bg-cream p-10 text-center text-ink-soft ring-1 ring-line">{needle ? c.noResult : ui.catalog.empty}</p>
          ) : filtering ? (
            <>
              <p className="mt-10 text-sm font-semibold text-ink-faint">{c.results} · {shown.length}</p>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((co, i) => <li key={co.id}><CourseTile course={co} i={i} /></li>)}</ul>
            </>
          ) : (
            <>
              {featured && (
                <Link to={`/formations/${featured.id}`} className={`${x.show} group mt-12 grid overflow-hidden rounded-[2rem] bg-cream ring-1 ring-line transition-all duration-500 hover:shadow-[0_40px_80px_-50px_rgba(17,27,39,0.6)] lg:grid-cols-[1.15fr_0.85fr]`}>
                  <LCover course={featured} big play className="aspect-video w-full lg:aspect-auto lg:h-full lg:min-h-[22rem]" />
                  <span className="flex flex-col justify-center p-8 sm:p-12">
                    <span className="text-xs font-semibold uppercase tracking-wider text-coffee">{c.featured} · {featured.level}</span>
                    <span className="mt-4 font-display text-3xl leading-tight text-ink sm:text-4xl">{featured.title}</span>
                    {featured.text && <span className="mt-4 leading-relaxed text-ink-soft">{featured.text}</span>}
                    <span className="mt-8 inline-flex w-fit items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-cream transition-colors group-hover:bg-coffee-dark"><Play size={13} fill="currentColor" aria-hidden="true" />{ui.course.start}</span>
                  </span>
                </Link>
              )}
              <Rail title={c.startHere} sub={c.startLead} list={free.filter((co) => co !== featured)} />
              <Rail title={c.goFurther} sub={c.goFurtherLead} list={exclusive} />
              <div className="mt-14">
                <h3 className={`${x.show} text-2xl font-semibold tracking-tight text-ink`}>{c.allCourses}</h3>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map((co, i) => <li key={co.id}><CourseTile course={co} i={i} /></li>)}</ul>
              </div>
            </>
          )}
          {offline && status === "ready" && <p className="mt-8 text-xs text-ink-faint">{c.offline}</p>}
        </div>
      </section>

      {/* ── Méthode : trois étapes, photo à droite ── */}
      <section id="methode" className={`${l.anchor} bg-cream px-5 py-24 sm:px-6 sm:py-32`}>
        <div className="mx-auto grid max-w-content items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
          <div>
            <Head kicker={ui.how.eyebrow} title={ui.how.title} />
            <ol className="mt-12 space-y-4">
              {ui.how.steps.map((s, i) => {
                const I = STEP_ICONS[i];
                return (
                  <li key={s.title} style={{ "--d": `${i * 90}ms` }} className={`${x.show} ${x.lift} group flex gap-5 rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-7`}>
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-latte-soft text-coffee transition-colors group-hover:bg-ink group-hover:text-cream"><I size={22} strokeWidth={1.75} aria-hidden="true" /></span>
                    <span>
                      <span className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{c.step} {String(i + 1).padStart(2, "0")}</span>
                      <span className="mt-1 block text-xl font-semibold tracking-tight text-ink">{s.title}</span>
                      <span className="mt-2 block leading-relaxed text-ink-soft">{s.text}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
          <figure className={`${x.show} relative`}>
            <span aria-hidden="true" className="absolute -inset-8 -z-10 rounded-[3rem] bg-[radial-gradient(closest-side,var(--sl-glow),transparent)]" />
            <Photo k="laptop" className="aspect-[4/5] w-full rounded-[2rem] shadow-[0_60px_120px_-60px_rgba(17,27,39,0.6)] ring-1 ring-line" />
            <figcaption className={`${x.float} absolute -bottom-6 left-6 right-6 flex items-center gap-4 rounded-2xl bg-surface/90 p-4 shadow-[0_30px_60px_-30px_rgba(17,27,39,0.5)] ring-1 ring-line backdrop-blur-xl sm:left-auto sm:right-[-1.5rem] sm:w-72`}>
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-cream"><LineChart size={19} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-semibold text-ink">{ui.how.steps[1].title}</span>
                <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-latte-soft"><span className={`${l.grow} block h-full w-2/3 rounded-full bg-coffee`} /></span>
              </span>
            </figcaption>
          </figure>
        </div>
      </section>

      <PlansBlock ui={ui} c={c} />

      <InPersonPanel />

      <Faq kicker={ui.faq.eyebrow} title={ui.faq.heading} items={ui.faq.items} />

      {/* ── Dernier appel ── */}
      <section className="bg-cream px-5 py-24 sm:px-6 sm:py-28">
        <div className={`${x.show} mx-auto max-w-3xl text-center`}>
          <Kicker className="flex justify-center">{ui.brand}</Kicker>
          <h2 className="mt-6 font-display text-[2.4rem] leading-[1.04] tracking-[-0.02em] text-ink sm:text-6xl">{ui.hero.title}</h2>
          <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
            <a href="#catalogue" className={btnPrimary}><Play size={14} fill="currentColor" aria-hidden="true" />{ui.hero.ctaWatch}</a>
            <Link to="/formations/inscription" className={btnGhost}>{ui.hero.ctaRegister}<ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
        </div>
      </section>
    </LearnFrame>
  );
}
