"use client";
// Ouverture de la page /infos (v4). Rendue côté serveur (seule partie du HTML statique, cf. réserve C-08).
// Titre serif révélé mot à mot, deux boutons, puis une scène produit : un téléphone qui fait défiler l'aperçu
// des services réels, des repères flottants (chiffres déjà publiés sur la page) avec parallaxe au pointeur,
// et un bandeau défilant des partenaires du réseau. Toutes les animations sont en CSS et coupées si
// l'utilisateur demande moins d'animations.
import BrandName from "@/components/brand/BrandName.jsx";
import { Fragment, useRef } from "react";
import { ArrowRight, Check, MapPin, Search } from "lucide-react";
import { Link } from "@/port/router.jsx";
import ServicePhoto from "@/port/components/art/ServicePhoto.jsx";
import s from "./infos.module.css";

const SHADOW = "shadow-[0_30px_60px_-28px_rgba(17,27,39,0.45)]";

function Words({ text, start = 0, className = "" }) {
  return String(text).split(" ").map((w, i) => (
    <Fragment key={`${w}-${i}`}><span className={`${s.word} ${className}`} style={{ "--i": start + i }}>{w}</span>{" "}</Fragment>
  ));
}

export default function InfosHero({ t, c, list, labelsFor, partners, facts, langs, ready }) {
  const scene = useRef(null);
  const titleStart = t("hero.titleStart");
  const startCount = String(titleStart).split(" ").length;

  function onMove(e) {
    if (e.pointerType !== "mouse" || !scene.current) return;
    const r = scene.current.getBoundingClientRect();
    scene.current.style.setProperty("--px", ((e.clientX - r.left) / r.width - 0.5) * 2);
    scene.current.style.setProperty("--py", ((e.clientY - r.top) / r.height - 0.5) * 2);
  }
  function onLeave() {
    scene.current?.style.setProperty("--px", 0);
    scene.current?.style.setProperty("--py", 0);
  }

  const screenItems = list.slice(0, 9);
  const screen = (
    <>
      <div className="relative h-24 sm:h-28 shrink-0 overflow-hidden rounded-2xl bg-latte-soft">
        <img src="/images/hero.jpg" alt="" width={1672} height={941} decoding="async" className="absolute inset-0 h-full w-full object-cover" />
        <span className={`${s.tileShade} absolute inset-0`} />
        <span className="absolute bottom-2.5 left-3 right-3 text-[0.7rem] font-semibold leading-tight text-cream-fixed">{t("hero.badge")}</span>
      </div>
      <p className="mt-3 text-[0.7rem] font-semibold text-ink">{c.phone.all}</p>
      <ul className="mt-2 grid grid-cols-3 gap-2 pb-3">
        {screenItems.map((item) => (
          <li key={item.key} className="min-w-0">
            <span className="relative block aspect-square overflow-hidden rounded-xl bg-latte-light">{ready && <ServicePhoto name={item.key} className="absolute inset-0 h-full w-full" />}</span>
            <span className="mt-1 block truncate text-center text-[0.6rem] text-ink-soft">{labelsFor(item).label}</span>
          </li>
        ))}
      </ul>
    </>
  );

  // HTML statique : une seule série ; les copies nécessaires à la boucle sont ajoutées après hydratation.
  const marqueeSet = ready ? [...partners, ...partners, ...partners] : partners;

  return (
    <section className="relative overflow-hidden bg-surface pt-32 sm:pt-40">
      <span aria-hidden="true" className={`${s.heroBg} pointer-events-none absolute inset-x-0 top-0 h-[44rem]`} />
      <span aria-hidden="true" className={`${s.heroGlow} pointer-events-none absolute inset-x-0 top-0 h-[36rem]`} />

      <div className="relative mx-auto max-w-5xl px-5 text-center sm:px-6">
        <a href="#about" className={`${s.fadeUp} group inline-flex items-center gap-2.5 rounded-full bg-surface/80 py-1.5 pl-4 pr-4 sm:pl-2 text-[0.8rem] sm:text-sm font-medium text-ink-soft ring-1 ring-line backdrop-blur transition-colors hover:text-ink`}>
          <span className="hidden items-center gap-1.5 whitespace-nowrap rounded-full bg-latte-soft px-2.5 py-0.5 text-xs font-semibold text-coffee-dark sm:inline-flex">
            <span aria-hidden="true" className={`${s.pulse} relative h-1.5 w-1.5 rounded-full bg-coffee text-coffee`} />{c.phone.route}
          </span>
          {t("hero.badge")}
          <ArrowRight size={14} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
        </a>
        <h1 className="mt-8 font-display text-ink" style={{ fontSize: "clamp(2.55rem, 1.2rem + 5vw, 6rem)", lineHeight: 1.02, letterSpacing: "-0.025em", fontWeight: 430 }}>
          <Words text={titleStart} />
          <em className="italic text-coffee"><Words text={t("hero.titleEm")} start={startCount} /></em>
        </h1>
        <p className={`${s.fadeUp} mx-auto mt-7 max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl`} style={{ "--d": "380ms" }}>{t("hero.lead")}</p>
        <div className={`${s.fadeUp} mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row`} style={{ "--d": "480ms" }}>
          <Link to="#explorer" className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-7 py-4 text-base font-medium text-cream shadow-[0_14px_34px_-14px_rgba(17,27,39,0.7)] transition-all hover:-translate-y-0.5 hover:bg-coffee-dark sm:w-auto">
            {c.heroPrimary}<ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link to="#rejoindre" className="inline-flex w-full items-center justify-center rounded-full bg-surface px-7 py-4 text-base font-medium text-ink ring-1 ring-ink/15 transition-all hover:-translate-y-0.5 hover:ring-ink/35 sm:w-auto">
            {c.heroSecondary}
          </Link>
        </div>
      </div>

      {/* Scène produit */}
      <div ref={scene} onPointerMove={onMove} onPointerLeave={onLeave}
        className="relative mx-auto mt-16 h-[27rem] max-w-6xl px-2 sm:mt-20 sm:h-[35rem]">
        <span aria-hidden="true" className={`${s.ring} absolute bottom-0 left-1/2 h-[19rem] w-[38rem] -translate-x-1/2 sm:h-[32rem] sm:w-[64rem]`} />
        <span aria-hidden="true" className={`${s.ring} absolute bottom-0 left-1/2 h-[13.5rem] w-[27rem] -translate-x-1/2 sm:h-[23rem] sm:w-[46rem]`} />
        <span aria-hidden="true" className={`${s.arc} absolute bottom-0 left-1/2 h-[16rem] w-[32rem] -translate-x-1/2 sm:h-[27rem] sm:w-[54rem]`} />

        {/* Téléphone */}
        <div aria-hidden="true" className="absolute bottom-0 left-1/2 z-10 -translate-x-1/2">
          <div className={s.phoneIn}>
          <div className={`${s.depth} relative h-[24.5rem] w-[13.5rem] overflow-hidden rounded-t-[2.6rem] bg-ink-fixed p-[9px] pb-0 shadow-[0_50px_90px_-30px_rgba(17,27,39,0.6)] sm:h-[32rem] sm:w-[17.5rem]`} style={{ "--k": "-6px" }}>
            <span className="pointer-events-none absolute inset-0 z-20 rounded-t-[2.6rem] bg-[linear-gradient(115deg,rgba(255,255,255,0.14)_0%,transparent_35%)]" />
            <div className="flex h-full flex-col overflow-hidden rounded-t-[2rem] bg-cream px-3.5 pt-2.5">
              <span className="mx-auto h-5 w-20 shrink-0 rounded-full bg-ink-fixed" />
              <div className="mt-3 flex shrink-0 items-center justify-between">
                <span className="font-display text-lg text-ink">Rafiki</span>
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-coffee font-display text-xs text-on-coffee">R</span>
              </div>
              <span className="mt-3 flex shrink-0 items-center gap-2 rounded-full bg-surface px-3 py-2 text-[0.7rem] text-ink-faint ring-1 ring-line"><Search size={12} />{c.phone.search}</span>
              <div className={`${s.screenFade} mt-3 min-h-0 flex-1 overflow-hidden`}>
                <div className={ready ? s.screenScroll : undefined}>{screen}{ready && screen}</div>
              </div>
            </div>
          </div>
          </div>
        </div>

        {/* Repères flottants */}
        <div className={`${s.pop} absolute left-[3%] top-[2%] hidden md:block lg:left-[7%]`} style={{ "--d": "900ms" }}>
          <figure className={`${s.depth} ${s.floatSlow} w-44 overflow-hidden rounded-2xl bg-surface/85 p-1.5 ring-1 ring-line backdrop-blur-xl ${SHADOW}`} style={{ "--k": "16px" }}>
            <img src="/images/afrique/enfants-ensemble-senegal.jpg" alt="" width={1200} height={900} decoding="async" className="h-32 w-full rounded-xl object-cover object-[center_40%]" />
            <figcaption className="flex justify-between px-1.5 pb-1 pt-2 text-[0.65rem] font-semibold tracking-wide text-ink-soft">{langs.map((lg) => <span key={lg}>{lg}</span>)}</figcaption>
          </figure>
        </div>

        <div className={`${s.pop} absolute bottom-[20%] left-0 z-20 sm:left-[1%] lg:left-[6%]`} style={{ "--d": "1000ms" }}>
          <div className={`${s.depth} ${s.float} w-[8.5rem] rounded-2xl bg-latte-light p-3.5 ring-1 ring-surface/60 sm:bg-latte-light/90 backdrop-blur-xl sm:w-52 sm:p-5 ${SHADOW}`} style={{ "--k": "22px" }}>
            <p className="flex items-center gap-1.5 text-[0.65rem] font-semibold text-coffee-dark sm:text-xs"><BrandName className="text-sm sm:text-base" /></p>
            <p className="mt-1.5 font-display text-4xl leading-none tabular-nums text-ink sm:text-5xl">{facts[0].n}</p>
            <p className="mt-1 text-[0.68rem] leading-snug text-ink-soft sm:text-xs">{facts[0].label}</p>
          </div>
        </div>

        <div className={`${s.pop} absolute right-0 top-[3%] z-20 sm:right-[1%] lg:right-[7%]`} style={{ "--d": "1100ms" }}>
          <div className={`${s.depth} ${s.floatSlow} w-[8.5rem] rounded-2xl bg-coffee p-3.5 text-on-coffee sm:w-52 sm:p-5 ${SHADOW}`} style={{ "--k": "18px" }}>
            <p className="flex items-center gap-1.5 text-[0.65rem] font-semibold opacity-80 sm:text-xs"><MapPin size={13} aria-hidden="true" />{c.phone.route}</p>
            <p className="mt-1.5 font-display text-4xl leading-none tabular-nums sm:text-5xl">{facts[2].n}</p>
            <p className="mt-1 text-[0.68rem] leading-snug opacity-80 sm:text-xs">{facts[2].label}</p>
          </div>
        </div>

        <div className={`${s.pop} absolute bottom-[8%] right-[2%] hidden md:block lg:right-[9%]`} style={{ "--d": "1200ms" }}>
          <div className={`${s.depth} ${s.float} w-56 rounded-2xl bg-surface/85 p-4 ring-1 ring-line backdrop-blur-xl ${SHADOW}`} style={{ "--k": "26px" }}>
            <div className="flex -space-x-2">
              {partners.map((p) => <span key={p.slug} className="flex h-9 w-9 items-center justify-center rounded-full bg-coffee font-display text-sm italic text-on-coffee ring-2 ring-surface">{p.initial}</span>)}
            </div>
            <p className="mt-3 flex items-baseline gap-2"><span className="font-display text-3xl leading-none tabular-nums text-ink">{facts[1].n}</span><span className="text-xs leading-snug text-ink-soft">{facts[1].label}</span></p>
          </div>
        </div>

        <div className={`${s.pop} absolute left-[14%] top-[40%] hidden lg:block`} style={{ "--d": "1300ms" }}>
          <span className={`${s.depth} ${s.floatSlow} inline-flex items-center gap-1.5 rounded-full bg-surface/85 px-3.5 py-2 text-xs font-semibold text-ink ring-1 ring-line backdrop-blur-xl shadow-[0_16px_30px_-18px_rgba(17,27,39,0.5)]`} style={{ "--k": "12px" }}>
            <Check size={13} aria-hidden="true" className="text-coffee" />{facts[3].n} {facts[3].label}
          </span>
        </div>

        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-16 bg-gradient-to-t from-surface to-transparent" />
      </div>

      {/* Bandeau défilant des partenaires */}
      <div className="relative z-10 border-t border-line bg-surface py-8">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.18em] text-ink-faint">{t("hero.alreadyIn")}</p>
        <div className={`${s.fadeEdges} ${s.marqueeWrap} mx-auto mt-6 max-w-5xl overflow-hidden`}>
          <ul className={`${ready ? s.marquee : ""} mx-auto flex w-max items-center`}>
            {(ready ? [0, 1] : [0]).map((dup) => marqueeSet.map((p, i) => (
              <li key={`${dup}-${i}`} aria-hidden={dup === 1 || i >= partners.length ? "true" : undefined} className="px-8 sm:px-12">
                <Link to={`/partenaires/${p.slug}`} tabIndex={dup === 1 || i >= partners.length ? -1 : undefined}
                  className={`whitespace-nowrap text-ink/50 transition-colors hover:text-ink ${["font-display text-2xl font-semibold uppercase tracking-[0.08em]", "font-display text-2xl italic", "text-xl font-bold tracking-tight", "text-xl font-semibold uppercase tracking-[0.18em]"][i % 4]}`}>{p.name}</Link>
              </li>
            )))}
          </ul>
        </div>
      </div>
    </section>
  );
}
