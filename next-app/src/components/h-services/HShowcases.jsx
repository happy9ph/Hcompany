"use client";
// Aperçus propres à chaque service : la carte du hero (HeroPreview) et la section « Aperçu » (Showcase).
// Uniquement des données déjà publiées dans src/port/data/hServicePages.js (itinéraires, étapes, offres, langues)
// et le catalogue des formations (useCourses) : aucun prix, horaire ni chiffre inventé, aucune illustration.
import { ArrowLeftRight, ArrowRight, ArrowUpRight, BookOpen, Bus, Check, Circle, MapPin, Package, Play, Quote } from "lucide-react";
import { Link } from "@/port/router.jsx";
import { iconFor } from "@/port/data/serviceIcons.js";
import { useCourses } from "@/port/data/courses.js";
import { SERVICE_UI } from "@/port/i18n/servicePageUi.js";
import x from "../infos/infos.module.css";
import h from "./h.module.css";

const pad = (n) => String(n).padStart(2, "0");
const stopsOf = (routes) => [...new Set(routes.flatMap((r) => [r.from, r.to]))];

/* ───────────────────────── Carte du hero ───────────────────────── */

function CardHead({ icon: Icon, title, badge }) {
  return (
    <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-4 sm:px-6">
      <span className="flex items-center gap-3">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-ink text-cream"><Icon size={17} aria-hidden="true" /></span>
        <span className="text-sm font-semibold text-ink">{title}</span>
      </span>
      {badge && <span className="rounded-full bg-latte-soft px-3 py-1 text-xs font-medium text-coffee-dark">{badge}</span>}
    </div>
  );
}

function RoutesCard({ page, c }) {
  const routes = page.routes || [];
  const first = routes[0];
  return (
    <>
      <CardHead icon={Bus} title={c.routeSearch} badge={first?.tag} />
      {first && (
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 px-5 pt-6 sm:gap-3 sm:px-6">
          <span className="min-w-0"><span className="block text-xs font-medium text-ink-faint">{c.from}</span><span className="mt-1 block truncate font-display text-xl text-ink sm:text-3xl">{first.from}</span></span>
          <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-latte-soft text-coffee"><ArrowLeftRight size={16} /></span>
          <span className="min-w-0 text-right"><span className="block text-xs font-medium text-ink-faint">{c.to}</span><span className="mt-1 block truncate font-display text-xl text-ink sm:text-3xl">{first.to}</span></span>
        </div>
      )}
      <div className={`${h.ticketCut} mx-5 mt-6 border-t border-dashed border-line sm:mx-6`} />
      <ul className="px-3 py-3 sm:px-4">
        {routes.slice(1, 5).map((r) => (
          <li key={r.from + r.to} className="flex items-center gap-3 rounded-xl px-2 py-2.5 text-sm">
            <MapPin size={15} aria-hidden="true" className="shrink-0 text-coffee" />
            <span className="min-w-0 flex-1 truncate text-ink">{r.from} <span className="text-ink-faint">→</span> {r.to}</span>
            <span className="shrink-0 rounded-full px-2.5 py-0.5 text-xs text-ink-soft ring-1 ring-line">{r.tag}</span>
          </li>
        ))}
      </ul>
    </>
  );
}

function TrackingCard({ page, c }) {
  const stages = page.stages || [];
  return (
    <>
      <CardHead icon={Package} title={c.trackStatus} badge={c.preview} />
      <div className="px-5 pt-5 sm:px-6">
        <p className="text-xs font-medium text-ink-faint">{c.trackRef}</p>
        <p className="mt-1 font-mono text-lg tracking-wider text-ink">{c.trackPlaceholder}</p>
      </div>
      <ol className="relative px-5 py-5 sm:px-6">
        <span aria-hidden="true" className="absolute bottom-9 left-[2.05rem] top-9 w-px bg-line sm:left-[2.3rem]" />
        {stages.map((st, i) => {
          const done = i < 2, now = i === 2;
          return (
            <li key={st.title} className="relative flex gap-4 py-2.5">
              <span className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${done ? "bg-ink text-cream" : now ? "bg-coffee text-on-coffee" : "bg-surface text-ink-faint ring-1 ring-line"}`}>
                {done ? <Check size={13} aria-hidden="true" /> : <Circle size={8} aria-hidden="true" fill="currentColor" className={now ? h.blink : ""} />}
              </span>
              <span className="min-w-0">
                <span className={`block text-sm font-semibold ${done || now ? "text-ink" : "text-ink-faint"}`}>{st.title}</span>
                <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft line-clamp-1">{st.text}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function OptionsCard({ page, items, Icon }) {
  return (
    <>
      <CardHead icon={Icon} title={page.showcaseTitle} />
      <ul className="p-3 sm:p-4">
        {items.slice(0, 4).map((it) => {
          const I = iconFor(it.icon);
          return (
            <li key={it.title} className="flex items-center gap-4 rounded-2xl px-2 py-3 transition-colors hover:bg-latte-soft/60">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-latte-soft text-coffee"><I size={19} strokeWidth={1.75} aria-hidden="true" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">{it.title}</span>
                <span className="block truncate text-xs text-ink-soft">{it.text}</span>
              </span>
              {it.tag && <span className="hidden shrink-0 rounded-full px-2.5 py-0.5 text-xs text-ink-soft ring-1 ring-line sm:inline">{it.tag}</span>}
            </li>
          );
        })}
      </ul>
    </>
  );
}

function CoursesCard({ page, c }) {
  const { status, courses } = useCourses();
  return (
    <>
      <CardHead icon={BookOpen} title={page.showcaseTitle} badge={c.free} />
      <ul className="p-3 sm:p-4">
        {status === "loading" && [0, 1, 2].map((i) => <li key={i} className="m-2 h-12 animate-pulse rounded-xl bg-latte-soft" />)}
        {status !== "loading" && courses.slice(0, 4).map((co) => (
          <li key={co.id}>
            <Link to={`/formations/${co.id}`} className="group flex items-center gap-4 rounded-2xl px-2 py-3 transition-colors hover:bg-latte-soft/60">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-ink text-cream"><Play size={15} aria-hidden="true" fill="currentColor" /></span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold text-ink">{co.title}</span>
                {co.level && <span className="block truncate text-xs text-ink-soft">{co.level}</span>}
              </span>
              <ArrowUpRight size={16} aria-hidden="true" className="shrink-0 text-ink-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function Corridor({ ui, big = false }) {
  return (
    <div className="relative flex items-center gap-4 sm:gap-6">
      {[ui.corridorFrom, ui.corridorTo].map((label, i) => (
        <span key={label} className={`${i === 1 ? "order-3" : ""} flex shrink-0 items-center justify-center rounded-full bg-surface font-display text-ink ring-1 ring-line ${big ? "h-24 w-24 text-3xl sm:h-32 sm:w-32 sm:text-4xl" : "h-16 w-16 text-xl"}`}>{label}</span>
      ))}
      <span className="relative order-2 h-10 flex-1" aria-hidden="true">
        <span className={`${h.dash} absolute inset-x-0 top-1/2 -translate-y-1/2 text-coffee-light`} />
        <span className={`${h.travel} absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-cream`}><ArrowLeftRight size={16} /></span>
      </span>
    </div>
  );
}

function CorridorCard({ page, c, ui, Icon }) {
  return (
    <>
      <CardHead icon={Icon} title={page.showcaseTitle} badge={ui.corridorSoon} />
      <div className="px-5 py-8 sm:px-8 sm:py-10"><Corridor ui={ui} /></div>
      <p className="border-t border-line px-5 py-4 text-xs leading-relaxed text-ink-soft sm:px-6">{c.corridorNote}</p>
    </>
  );
}

function LanguagesCard({ page, Icon }) {
  const langs = page.languages || [];
  return (
    <>
      <CardHead icon={Icon} title={page.showcaseTitle} />
      <ul className="space-y-3 p-5 sm:p-6">
        {langs.map((l, i) => (
          <li key={l.name} className={`flex ${i % 2 ? "justify-end" : ""}`}>
            <span className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${i % 2 ? "rounded-br-md bg-ink text-cream" : "rounded-bl-md bg-latte-soft text-ink"}`}>
              <span className={`block text-[0.7rem] font-semibold ${i % 2 ? "opacity-60" : "text-coffee-dark"}`}>{l.name}</span>
              {l.sample}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

function StepsCard({ page, Icon }) {
  return (
    <>
      <CardHead icon={Icon} title={page.stepsTitle} />
      <ol className="p-3 sm:p-4">
        {(page.steps || []).map((st, i) => (
          <li key={st.title} className="flex items-start gap-4 rounded-2xl px-2 py-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-latte-soft text-xs font-semibold text-coffee-dark">{pad(i + 1)}</span>
            <span className="min-w-0">
              <span className="block text-sm font-semibold text-ink">{st.title}</span>
              <span className="mt-0.5 block text-xs leading-relaxed text-ink-soft line-clamp-2">{st.text}</span>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}

export function HeroPreview({ page, c, lang, Icon }) {
  const ui = SERVICE_UI[lang] || SERVICE_UI.fr;
  let body;
  switch (page.showcase) {
    case "routes": body = <RoutesCard page={page} c={c} />; break;
    case "tracking": body = <TrackingCard page={page} c={c} />; break;
    case "stays": body = <OptionsCard page={page} items={page.stays || []} Icon={Icon} />; break;
    case "dining": body = <OptionsCard page={page} items={page.options || []} Icon={Icon} />; break;
    case "courses": body = <CoursesCard page={page} c={c} />; break;
    case "corridor": body = <CorridorCard page={page} c={c} ui={ui} Icon={Icon} />; break;
    case "languages": body = <LanguagesCard page={page} Icon={Icon} />; break;
    default: body = <StepsCard page={page} Icon={Icon} />;
  }
  return <div className={`${h.card} overflow-hidden rounded-[1.75rem] ring-1 ring-line`}>{body}</div>;
}

/* ───────────────────────── Section « Aperçu » ───────────────────────── */

function Head({ kicker, title, lead, Kicker }) {
  return (
    <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
      <div className={x.show}>
        <Kicker>{kicker}</Kicker>
        <h2 className="mt-5 font-display text-[2.4rem] leading-[1.04] tracking-[-0.02em] text-ink sm:text-6xl">{title}</h2>
      </div>
      {lead && <p className={`${x.show} text-lg leading-relaxed text-ink-soft`} style={{ "--d": "120ms" }}>{lead}</p>}
    </div>
  );
}

function RouteGrid({ page }) {
  const routes = page.routes || [];
  const stops = stopsOf(routes);
  return (
    <>
      <ul className="mt-10 flex flex-wrap gap-2">
        {stops.map((city, i) => (
          <li key={city} style={{ "--d": `${i * 50}ms` }} className={`${x.show} inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-medium text-ink ring-1 ring-line`}>
            <MapPin size={14} aria-hidden="true" className="text-coffee" />{city}
          </li>
        ))}
      </ul>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {routes.map((r, i) => (
          <li key={r.from + r.to} style={{ "--d": `${(i % 3) * 80}ms` }} className={x.show}>
            <Link to={page.ctaTo || "/transport"} className={`${x.lift} group flex h-full flex-col rounded-3xl bg-cream p-6 ring-1 ring-line`}>
              <span className="flex items-center justify-between">
                <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink-soft ring-1 ring-line">{r.tag}</span>
                <ArrowUpRight size={18} aria-hidden="true" className="text-ink-faint transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
              </span>
              <span className="mt-8 block font-display text-2xl leading-tight text-ink">{r.from}</span>
              <span aria-hidden="true" className="my-3 flex items-center gap-2 text-coffee-light"><Bus size={16} className="shrink-0 text-coffee" /><span className={`${h.dash} flex-1`} /><MapPin size={15} className="shrink-0 text-coffee" /></span>
              <span className="block text-right font-display text-2xl leading-tight text-ink">{r.to}</span>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}

function StageTrack({ page }) {
  const stages = page.stages || [];
  return (
    <ol className="relative mt-14 grid gap-4 md:grid-cols-4">
      <span aria-hidden="true" className="absolute left-6 right-6 top-6 hidden h-px bg-gradient-to-r from-coffee/60 via-line to-line md:block" />
      {stages.map((st, i) => (
        <li key={st.title} style={{ "--d": `${i * 90}ms` }} className={`${x.show} relative`}>
          <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-ink font-display text-lg text-cream shadow-[0_14px_30px_-16px_rgba(17,27,39,0.6)]">{pad(i + 1)}</span>
          <div className="mt-5 rounded-3xl bg-cream p-6 ring-1 ring-line">
            <h3 className="text-lg font-semibold text-ink">{st.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">{st.text}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

function OptionGrid({ items }) {
  return (
    <ul className={`mt-14 grid gap-4 sm:grid-cols-2 ${items.length >= 4 ? "lg:grid-cols-4" : "lg:grid-cols-3"}`}>
      {items.map((it, i) => {
        const I = iconFor(it.icon);
        return (
          <li key={it.title} style={{ "--d": `${(i % 4) * 80}ms` }} className={x.show}>
            <div className={`${x.lift} flex h-full flex-col rounded-3xl bg-cream p-7 ring-1 ring-line`}>
              <span className="flex items-start justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-surface text-coffee ring-1 ring-line"><I size={22} strokeWidth={1.75} aria-hidden="true" /></span>
                {it.tag && <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink-soft ring-1 ring-line">{it.tag}</span>}
              </span>
              <h3 className="mt-8 text-lg font-semibold text-ink">{it.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{it.text}</p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}

export function CourseGrid({ page, c }) {
  const { status, courses } = useCourses();
  if (status === "loading") return <p className="mt-14 text-sm text-ink-soft">{c.coursesLoading}</p>;
  return (
    <>
      <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {courses.slice(0, 6).map((co, i) => (
          <li key={co.id} style={{ "--d": `${(i % 3) * 80}ms` }} className={x.show}>
            <Link to={`/formations/${co.id}`} className={`${x.lift} group flex h-full flex-col rounded-3xl bg-cream p-7 ring-1 ring-line`}>
              <span className="flex items-start justify-between gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-cream transition-colors group-hover:bg-coffee"><Play size={17} aria-hidden="true" fill="currentColor" /></span>
                {co.level && <span className="rounded-full bg-surface px-3 py-1 text-xs font-medium text-ink-soft ring-1 ring-line">{co.level}</span>}
              </span>
              <h3 className="mt-8 text-lg font-semibold text-ink">{co.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-soft line-clamp-3">{co.text || co.description}</p>
              <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-coffee">{page.cta}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-1" /></span>
            </Link>
          </li>
        ))}
      </ul>
      <Link to="/formations" className={`${x.show} mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3 text-sm font-semibold text-cream transition-colors hover:bg-coffee-dark`}>{c.coursesAll}<ArrowRight size={15} aria-hidden="true" /></Link>
    </>
  );
}

function LanguageGrid({ page }) {
  return (
    <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {(page.languages || []).map((l, i) => (
        <li key={l.name} style={{ "--d": `${i * 80}ms` }} className={`${x.show} ${x.lift} flex flex-col rounded-3xl bg-cream p-7 ring-1 ring-line`}>
          <Quote size={22} aria-hidden="true" className="text-coffee-light" />
          <p className="mt-6 flex-1 font-display text-2xl leading-snug text-ink">{l.sample}</p>
          <p className="mt-6 border-t border-line pt-4 text-sm font-semibold text-coffee-dark">{l.name}</p>
        </li>
      ))}
    </ul>
  );
}

// Illustrations originales (culture africaine, SVG dessinés pour H-Company, dans public/illustrations).
const ILLUS = {
  h_transport_bus: ["bus-route-corridor.svg", "bus"],
  h_restaurant: ["cuisine-marmite.svg", "kitchen"],
  h_learning: ["enfants-ecriture-sol.svg", "ground"],
  h_translate: ["enfants-telephone-boites.svg", "tincan"],
};

function Illustration({ page, c }) {
  const il = ILLUS[page.key];
  if (!il) return null;
  return (
    <figure className={`${x.show} mt-12 overflow-hidden rounded-[2rem] ring-1 ring-line`}>
      <img src={`/illustrations/${il[0]}`} alt={c.illus[il[1]]} width={800} height={560} loading="lazy" decoding="async" className="aspect-[16/9] w-full object-cover object-bottom sm:aspect-[21/9]" />
    </figure>
  );
}

export function Showcase({ page, c, lang, Kicker }) {
  const ui = SERVICE_UI[lang] || SERVICE_UI.fr;
  let body = null, lead = page.showcaseLead;
  switch (page.showcase) {
    case "routes": body = <RouteGrid page={page} />; break;
    case "tracking": body = <StageTrack page={page} />; break;
    case "stays": body = <OptionGrid items={page.stays || []} />; break;
    case "dining": body = <OptionGrid items={page.options || []} />; break;
    case "courses": body = <CourseGrid page={page} c={c} />; break;
    case "languages": body = <><LanguageGrid page={page} /><p className="mt-6 text-sm text-ink-faint">{c.langNote}</p></>; break;
    case "corridor":
      body = (
        <div className={`${x.show} mt-14 rounded-[2rem] bg-cream px-6 py-14 ring-1 ring-line sm:px-16 sm:py-20`}>
          <div className="mx-auto max-w-3xl"><Corridor ui={ui} big /></div>
          <p className="mt-10 text-center text-sm font-semibold text-coffee-dark">{ui.corridorSoon}</p>
          <p className="mx-auto mt-2 max-w-xl text-center text-sm text-ink-soft">{c.corridorNote}</p>
        </div>
      );
      lead = page.showcaseLead;
      break;
    default: return null;
  }
  return (
    <section id="apercu" className={`${h.anchor} bg-surface px-5 py-24 sm:px-6 sm:py-36`}>
      <div className="mx-auto max-w-content">
        <Head kicker={c.showcaseKicker} title={page.showcaseTitle} lead={lead} Kicker={Kicker} />
        <Illustration page={page} c={c} />
        {body}
      </div>
    </section>
  );
}

export const hasShowcase = (page) => ["routes", "tracking", "stays", "dining", "courses", "languages", "corridor"].includes(page.showcase);
