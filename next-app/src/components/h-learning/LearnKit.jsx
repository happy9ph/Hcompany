"use client";
// Briques communes de la refonte H-Learning / U-Study (décembre 2026) : cadre de page (palette bleu ardoise ou mode
// sombre de /app, barre flottante, pied de page), apparition au défilement, couverture et carte de cours, photo.
// Même langage visuel que /infos v4, les pages /h et les pages partenaires. Le port (src/port) n'est pas modifié.
import { useEffect, useRef } from "react";
import { ArrowUpRight, Clock, Lock, Play } from "lucide-react";
import { Link } from "@/port/router.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import { themeFor } from "@/port/components/learning/CourseCover.jsx";
import { formatDuration } from "@/port/data/courses.js";
import HNav from "../h-services/HNav.jsx";
import x from "../infos/infos.module.css";
import l from "./learn.module.css";
import { PHOTOS } from "../afrique-photos.js";
import { LEARN_COPY } from "./copy.js";

export { x, l };

export function useLearnCopy() {
  const { lang } = useLanguage();
  return LEARN_COPY[lang] || LEARN_COPY.fr;
}

export function Kicker({ children, className = "", style }) {
  return <p className={className} style={style}><span className="inline-flex items-center gap-2 rounded-full bg-latte-soft px-3.5 py-1.5 text-sm font-semibold text-coffee-dark"><span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{children}</span></p>;
}

// Apparition au défilement (même mécanique que /infos v4 et /h) : data-in posé quand l'élément entre à 92 % de l'écran.
export function useReveal(root, deps) {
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

/** Cadre commun : palette scopée, barre flottante (HNav), contenu, pied de page. */
export function LearnFrame({ links = [], cta, ctaTo, onCta, backTo = "/formations", backLabel, revealKey, children }) {
  const { effective } = useTheme();
  const c = useLearnCopy();
  const root = useRef(null);
  useReveal(root, [revealKey]);
  return (
    <div id="top" ref={root} data-theme={effective === "dark" ? "dark" : "light"} className={`${effective === "dark" ? x.appDark : x.slate} ${l.page} min-h-screen bg-cream text-ink`}>
      <HNav links={links} cta={cta} ctaTo={ctaTo} onCta={onCta} menuLabel={c.menu} closeLabel={c.close} servicesLabel={backLabel || c.formations} backTo={backTo} />
      <main>{children}</main>
      <Footer />
    </div>
  );
}

/** Photo libre prise en Afrique (voir components/afrique-photos.js), avec légende accessible. */
export function Photo({ k, className = "", imgClass = "", eager = false, alt }) {
  const c = useLearnCopy();
  const p = PHOTOS[k];
  if (!p) return null;
  return (
    <img src={p.src} alt={alt ?? (c.photo[k] || "")} width={p.w} height={p.h} loading={eager ? "eager" : "lazy"} fetchPriority={eager ? "high" : undefined} decoding="async"
      style={{ objectPosition: p.pos }} className={`${className} ${imgClass} object-cover`} />
  );
}

/** Fond photo du hero, fondu dans la page (même effet que les pages /h). */
export function HeroPhoto({ k }) {
  const p = PHOTOS[k];
  if (!p) return <span aria-hidden="true" className={`${x.heroBg} pointer-events-none absolute inset-0`} />;
  return (
    <span aria-hidden="true" className={`${l.heroPhoto} pointer-events-none absolute inset-0`}>
      <img src={p.src} alt="" width={p.w} height={p.h} fetchPriority="high" decoding="async" style={{ objectPosition: p.pos }} />
    </span>
  );
}

/** Couverture de cours aux couleurs de la page : dégradé ardoise, pictogramme du thème, motif discret. */
export function LCover({ course, className = "", play = false, big = false, tag = true }) {
  const { Icon } = themeFor(course);
  if (course?.image_url) {
    return (
      <span className={`relative block overflow-hidden ${className}`}>
        <img src={course.image_url} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        {play && <PlayDot big={big} />}
      </span>
    );
  }
  const hue = Math.abs(Number(course?.id) || 0) % 4;
  return (
    <span aria-hidden="true" className={`${l.cover} ${l[`hue${hue}`]} relative block overflow-hidden ${className}`}>
      <span className={`${l.coverRings} absolute inset-0`} />
      <span className="absolute inset-0 flex items-center justify-center">
        <span className={`flex items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white backdrop-blur-sm ${big ? "h-20 w-20" : "h-14 w-14"}`}>
          <Icon size={big ? 34 : 24} strokeWidth={1.5} />
        </span>
      </span>
      {tag && course?.category && <span className="absolute left-4 top-4 rounded-full bg-white/12 px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-wider text-white/85 ring-1 ring-white/15">{course.category}</span>}
      {play && <PlayDot big={big} />}
    </span>
  );
}

function PlayDot({ big }) {
  return (
    <span className={`absolute bottom-4 right-4 flex items-center justify-center rounded-full bg-white text-[#111B27] shadow-xl transition-transform duration-500 group-hover:scale-110 ${big ? "h-14 w-14" : "h-10 w-10"}`}>
      <Play size={big ? 20 : 14} fill="currentColor" className="ml-0.5" />
    </span>
  );
}

/** Carte de cours : couverture, titre, méta, badge gratuit / bouquet. */
export function CourseTile({ course, i = 0 }) {
  const c = useLearnCopy();
  const n = course.lesson_count || 0;
  const dur = formatDuration(course.total_seconds);
  return (
    <Link to={`/formations/${course.id}`} style={{ "--d": `${(i % 3) * 80}ms` }}
      className={`${x.show} group flex h-full flex-col overflow-hidden rounded-3xl bg-surface ring-1 ring-line transition-all duration-500 hover:-translate-y-1.5 hover:shadow-[0_34px_70px_-40px_rgba(17,27,39,0.55)] hover:ring-coffee/30`}>
      <LCover course={course} play className="aspect-[16/10] w-full transition-transform duration-700 group-hover:scale-[1.03]" />
      <span className="flex flex-1 flex-col p-6">
        <span className="flex flex-wrap items-center gap-2">
          <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[0.7rem] font-semibold ${course.members_only ? "bg-ink text-cream" : "bg-[#E3F4EA] text-[#1F6B43]"}`}>
            {course.members_only && <Lock size={10} aria-hidden="true" />}{course.members_only ? c.plan : c.free}
          </span>
          {course.level && <span className="rounded-full bg-latte-soft px-2.5 py-1 text-[0.7rem] font-semibold text-coffee-dark">{course.level}</span>}
        </span>
        <span className="mt-4 block text-lg font-semibold leading-snug tracking-tight text-ink">{course.title}</span>
        {course.text && <span className="mt-2 block flex-1 text-sm leading-relaxed text-ink-soft line-clamp-2">{course.text}</span>}
        <span className="mt-5 flex items-center justify-between border-t border-line pt-4 text-xs text-ink-faint">
          <span className="flex items-center gap-3">
            {n > 0 && <span className="flex items-center gap-1"><Play size={11} aria-hidden="true" />{c.videos(n)}</span>}
            {dur && <span className="flex items-center gap-1"><Clock size={11} aria-hidden="true" />{dur}</span>}
            {!n && !dur && <span>H-Learning</span>}
          </span>
          <ArrowUpRight size={16} aria-hidden="true" className="text-ink-faint transition-all group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
        </span>
      </span>
    </Link>
  );
}

/** Titre de section : pastille, grand titre serif, chapeau. */
export function Head({ kicker, title, lead, center = false, className = "" }) {
  return (
    <div className={`${x.show} ${center ? "mx-auto text-center" : ""} max-w-3xl ${className}`}>
      {kicker && <Kicker className={center ? "flex justify-center" : ""}>{kicker}</Kicker>}
      <h2 className="mt-5 font-display text-[2.3rem] leading-[1.04] tracking-[-0.02em] text-ink sm:text-[3.4rem]">{title}</h2>
      {lead && <p className="mt-5 text-lg leading-relaxed text-ink-soft">{lead}</p>}
    </div>
  );
}

/** Accordéon FAQ (même rendu que /infos et /h). */
export function Faq({ id = "faq", kicker, title, items }) {
  if (!items?.length) return null;
  return (
    <section id={id} className={`${l.anchor} bg-surface px-5 py-24 sm:px-6 sm:py-32`}>
      <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
        <div className="lg:sticky lg:top-32 lg:self-start">
          <Kicker className={x.show}>{kicker}</Kicker>
          <h2 className={`${x.show} mt-5 font-display text-[2.3rem] leading-[1.04] tracking-[-0.02em] text-ink sm:text-[3.4rem]`} style={{ "--d": "80ms" }}>{title}</h2>
        </div>
        <div className="space-y-3">
          {items.map((f, i) => (
            <details key={f.q} style={{ "--d": `${i * 70}ms` }} className={`${x.faq} ${x.show} group rounded-2xl bg-cream px-6 ring-1 ring-line transition-colors open:bg-surface open:shadow-[0_24px_50px_-34px_rgba(17,27,39,0.45)]`} open={i === 0}>
              <summary className="flex cursor-pointer items-center justify-between gap-6 py-5 text-base font-semibold text-ink sm:text-lg">
                {f.q}
                <span className={`${x.sign} flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-surface text-lg text-coffee-dark ring-1 ring-line group-open:bg-ink group-open:text-cream`} aria-hidden="true">+</span>
              </summary>
              <p className="pb-6 pr-12 leading-relaxed text-ink-soft">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Champ de formulaire (inscription, paiement). */
export const field = "w-full rounded-2xl border border-line bg-surface px-4 py-3.5 text-[0.95rem] text-ink placeholder:text-ink-faint transition focus:border-coffee focus:outline-none focus:ring-4 focus:ring-coffee/10";

export function Field({ label, children, hint }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-medium text-ink">{label}</span>
      {children}
      {hint && <span className="mt-1.5 block text-xs text-ink-faint">{hint}</span>}
    </label>
  );
}

export const btnPrimary = "group inline-flex items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-base font-medium text-cream shadow-[0_18px_40px_-18px_rgba(17,27,39,0.7)] transition-colors hover:bg-coffee-dark disabled:cursor-not-allowed disabled:opacity-40";
export const btnGhost = "inline-flex items-center justify-center gap-2 rounded-full bg-surface px-7 py-4 text-base font-medium text-ink ring-1 ring-line transition-colors hover:ring-coffee/40";
