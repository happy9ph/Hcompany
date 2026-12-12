"use client";
// Accueil /app (fr, en et route historique), design aligné sur l'accueil de l'app Rafiki (handoff du 12/12/2026).
// Neutre et photographique : fond blanc, tuiles gris très clair, la couleur vient des visuels des services.
// Isolation : ce composant et accueil.module.css ne servent qu'à cette page. La coque /app (AppShell : barre latérale,
// barre du haut, recherche, notifications) n'est pas modifiée. Aucune donnée inventée : « À la une » et
// « Une petite faim ? » ne s'affichent qu'avec de vraies données de l'API (aujourd'hui l'API Next est un bouchon : masquées).
// Pas de bannière promotionnelle des services à venir (réservée à l'app). Pas d'emoji.
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Clock3, Flame, Sparkles, X } from "lucide-react";
import { Link, useOutletContext } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { api, uploadUrl } from "@/port/lib/api.js";
import { ALL_ORDER, COPY, HOME_GRID, SERVICES } from "./services.js";
import s from "./accueil.module.css";

const SIZE_CLASS = { big: s.big, medium: s.medium, compact: s.compact };

/** Une tuile de service : un seul élément focalisable, libellé complet « nom, description, état ». */
export function ServiceTile({ id, size = "compact", lang = "fr", c, area = false, priority = false, onNavigate }) {
  const sv = SERVICES[id];
  const desc = sv[lang] || sv.fr;
  const soon = sv.status !== "available" || !sv.to;
  const cls = `${s.tile} ${SIZE_CLASS[size]} ${soon ? s.soon : ""}`;
  const style = area ? { gridArea: id } : undefined;
  const body = (
    <>
      <span className={s.title}>{sv.name}</span>
      {size === "big" && <span className={s.desc}>{desc}</span>}
      {soon && <span className={s.pill}><Clock3 size={11} strokeWidth={2.4} aria-hidden="true" />{c.soon}</span>}
      <span className={s.visual} aria-hidden="true">
        <Image src={`/images/services/${sv.img}.png`} alt="" width={sv.w} height={sv.h} priority={priority}
          sizes={size === "big" ? "(min-width: 1024px) 400px, 50vw" : size === "medium" ? "(min-width: 1024px) 260px, 34vw" : "(min-width: 1024px) 200px, 30vw"} />
      </span>
    </>
  );
  if (soon) return <div role="link" aria-disabled="true" tabIndex={0} aria-label={`${sv.name}, ${desc}, ${c.soonLong}`} className={cls} style={style}>{body}</div>;
  return <Link to={sv.to} aria-label={`${sv.name}, ${desc}`} className={cls} style={style} onClick={onNavigate}>{body}</Link>;
}

/** Grille de l'accueil : 5 services + « Tous les services ». */
export function ServiceGrid({ lang, c, onAll }) {
  return (
    <div className={s.grid}>
      {HOME_GRID.map(({ key, size }) => <ServiceTile key={key} id={key} size={size} lang={lang} c={c} area priority={key === "food"} />)}
      <button type="button" onClick={onAll} aria-haspopup="dialog" className={`${s.tile} ${s.compact} ${s.allTile}`}>
        <span className={s.allTitle}>{c.all}</span>
        <span className={s.arrow} aria-hidden="true"><ArrowRight size={20} strokeWidth={2.4} /></span>
      </button>
    </div>
  );
}

/** Feuille « Tous les services » : <dialog> natif (focus piégé, Échap ferme). */
function AllServicesSheet({ open, onClose, lang, c }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);
  return (
    <dialog ref={ref} className={s.sheet} aria-labelledby="rf-all-title" onClose={onClose} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className={s.sheetInner}>
        <div className={s.grabber} aria-hidden="true" />
        <div className={s.sheetHead}>
          <h2 id="rf-all-title">{c.all}</h2>
          <button type="button" className={s.close} onClick={onClose} aria-label={c.close}><X size={20} /></button>
        </div>
        <div className={s.allGrid}>
          {ALL_ORDER.map((id) => <ServiceTile key={id} id={id} size="compact" lang={lang} c={c} onNavigate={onClose} />)}
        </div>
      </div>
    </dialog>
  );
}

function SectionHead({ Icon, title, sub, id }) {
  return (
    <div className={s.sectionHead}>
      <span className={s.badge} aria-hidden="true"><Icon size={22} /></span>
      <div><h2 id={id}>{title}</h2>{sub && <p>{sub}</p>}</div>
    </div>
  );
}

/** « À la une » : vraies annonces GET /api/v1/promos?placement=app_home. Vide ou erreur : section masquée. */
function Featured({ c, i }) {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(0);
  const track = useRef(null);
  useEffect(() => {
    let on = true;
    api.promos.serve("app_home", 5).then((r) => on && Array.isArray(r) && setItems(r.filter((p) => p && p.id && p.title))).catch(() => {});
    return () => { on = false; };
  }, []);
  const onScroll = useCallback(() => {
    const el = track.current; if (!el || !el.children.length) return;
    const w = el.children[0].getBoundingClientRect().width + 12;
    setActive(Math.min(items.length - 1, Math.round(el.scrollLeft / w)));
  }, [items.length]);
  const go = (k) => { const el = track.current?.children[k]; el?.scrollIntoView({ behavior: "smooth", inline: "start", block: "nearest" }); };
  if (!items.length) return null;
  return (
    <section className={`${s.section} ${s.reveal}`} style={{ "--i": i }} aria-labelledby="rf-featured">
      <SectionHead Icon={Sparkles} title={c.featured} id="rf-featured" />
      <div ref={track} className={s.carousel} onScroll={onScroll}>
        {items.map((p, k) => {
          const ext = /^https?:/.test(p.link || "");
          const img = p.image_url ? (/^https?:|^\//.test(p.image_url) ? p.image_url : uploadUrl(p.image_url)) : null;
          const inner = (
            <>
              {img && <><img className={s.adImg} src={img} alt="" loading="lazy" /><span className={s.adShade} /></>}
              <span className={s.adBody}>
                {p.sponsored && <span className={s.adKicker}>{c.sponsored}</span>}
                <span className={s.adTitle} style={{ display: "block" }}>{p.title}</span>
                {p.body && <span className={s.adText}>{p.body}</span>}
              </span>
              {p.cta_label && <span className={s.adCta} style={{ position: "relative", zIndex: 1 }}>{p.cta_label}<ArrowUpRight size={14} aria-hidden="true" /></span>}
            </>
          );
          const click = () => api.promos.clicked(p.id);
          const label = c.slide(k + 1, items.length);
          if (!p.link) return <div key={p.id} className={s.ad} aria-label={label}>{inner}</div>;
          return ext
            ? <a key={p.id} href={p.link} target="_blank" rel="noopener noreferrer sponsored" className={s.ad} onClick={click} aria-label={`${label} : ${p.title}`}>{inner}</a>
            : <Link key={p.id} to={p.link} className={s.ad} onClick={click} aria-label={`${label} : ${p.title}`}>{inner}</Link>;
        })}
      </div>
      {items.length > 1 && (
        <div className={s.dots}>
          {items.map((p, k) => <button key={p.id} type="button" className={`${s.dot} ${k === active ? s.dotOn : ""}`} aria-label={c.slide(k + 1, items.length)} aria-current={k === active ? "true" : undefined} onClick={() => go(k)} />)}
        </div>
      )}
    </section>
  );
}

/** « Une petite faim ? » : restaurants de GET /api/v1/restaurant/home (featured) avec photo. Rien de vrai : section masquée. */
function Hungry({ c, i }) {
  const [list, setList] = useState([]);
  useEffect(() => {
    let on = true;
    api.resto.home().then((d) => {
      if (!on) return;
      const items = (d?.featured || []).map((r) => ({ ...r, src: r.image ? uploadUrl(r.image) : null })).filter((r) => r.id && r.slug && r.name && r.src);
      setList(items.slice(0, 12));
    }).catch(() => {});
    return () => { on = false; };
  }, []);
  if (!list.length) return null;
  return (
    <section className={`${s.section} ${s.reveal}`} style={{ "--i": i }} aria-labelledby="rf-hungry">
      <SectionHead Icon={Flame} title={c.hungry} sub={c.hungrySub} id="rf-hungry" />
      <div className={s.feed}>
        {list.map((r) => (
          <Link key={r.id} to={`/restaurant/r/${r.slug}`} className={s.resto}>
            <img src={r.src} alt="" loading="lazy" />
            <span>{r.name}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default function AccueilRafiki() {
  const { lang } = useLanguage();
  const c = COPY[lang] || COPY.fr;
  usePageMeta({ title: lang === "en" ? "Home" : "Accueil" });
  const { first } = useOutletContext() || {};
  const { effective } = useTheme();
  // Aperçu du thème « Clair ardoise » de Rafiki : ?rf=ardoise (lu après l'hydratation, aucun écart serveur/client).
  const [preview, setPreview] = useState(null);
  useEffect(() => { const v = new URLSearchParams(window.location.search).get("rf"); if (v === "ardoise" || v === "orange") setPreview(v); }, []);
  const theme = effective === "dark" ? "dark" : preview || "orange";
  const [all, setAll] = useState(false);

  return (
    <div className={s.root} data-rf={theme}>
      <div className={s.inner}>
        <header className={`${s.hello} ${s.reveal}`} style={{ "--i": 0 }}>
          <h1>{c.hello}{first ? `, ${first}` : ""}</h1>
          <p>{c.sub}</p>
        </header>
        <section aria-label={c.services} className={s.reveal} style={{ "--i": 1 }}>
          <ServiceGrid lang={lang} c={c} onAll={() => setAll(true)} />
        </section>
        <Featured c={c} i={2} />
        <Hungry c={c} i={3} />
      </div>
      <AllServicesSheet open={all} onClose={() => setAll(false)} lang={lang} c={c} />
    </div>
  );
}
