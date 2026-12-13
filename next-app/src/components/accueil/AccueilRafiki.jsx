"use client";
// Accueil /app (fr, en et route historique), design aligné sur l'accueil de l'app Rafiki (handoff du 12/12/2026).
// Neutre et photographique : fond blanc, tuiles gris très clair, la couleur vient des visuels des services.
// Isolation : ce composant et accueil.module.css ne servent qu'à cette page. La coque /app (AppShell : barre latérale,
// barre du haut, recherche, notifications) n'est pas modifiée. Aucune donnée inventée : « À la une » et
// « Une petite faim ? » ne s'affichent qu'avec de vraies données de l'API (aujourd'hui l'API Next est un bouchon : masquées).
// Pas de bannière promotionnelle des services à venir (réservée à l'app). Pas d'emoji.
import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Clock3, Compass, FileText, Flame, GraduationCap, MapPin, Package, ShoppingBag, Sparkles, UtensilsCrossed, X, Zap } from "lucide-react";
import { Link, useOutletContext } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { api, uploadUrl } from "@/port/lib/api.js";
import { ALL_ORDER, COPY, DISCOVER, HOME_GRID, SERVICES, SHORTCUTS } from "./services.js";
import { PHOTOS } from "../afrique-photos.js";

const SHORTCUT_ICONS = { Package, MapPin, UtensilsCrossed, ShoppingBag, FileText, GraduationCap };
import s from "./accueil.module.css";

const SIZE_CLASS = { big: s.big, medium: s.medium, compact: s.compact };

/** Une tuile de service : un seul élément focalisable, libellé complet « nom, description, état ». */
export function ServiceTile({ id, size = "compact", lang = "fr", c, area = false, priority = false, onNavigate, index }) {
  const sv = SERVICES[id];
  const desc = sv[lang] || sv.fr;
  const soon = sv.status !== "available" || !sv.to;
  const cls = `${s.tile} ${SIZE_CLASS[size]} ${soon ? s.soon : ""} ${index !== undefined ? s.pop : ""}`;
  const style = { "--glow": sv.glow, ...(area ? { gridArea: id } : {}), ...(index !== undefined ? { "--t": index } : {}) };
  const body = (
    <>
      <span className={s.glow} aria-hidden="true" />
      {!soon && <span className={s.go} aria-hidden="true"><ArrowUpRight size={16} strokeWidth={2.4} /></span>}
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
      {HOME_GRID.map(({ key, size }, k) => <ServiceTile key={key} id={key} size={size} lang={lang} c={c} area priority={key === "food"} index={k} />)}
      <button type="button" onClick={onAll} aria-haspopup="dialog" className={`${s.tile} ${s.compact} ${s.allTile} ${s.pop}`} style={{ "--t": HOME_GRID.length }}>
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

/** Une annonce réelle (promo) : lien interne, lien externe (sponsored) ou carte simple. Clic compté par l'API. */
function PromoCard({ p, c, className, label }) {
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
  const aria = label ? `${label} : ${p.title}` : p.title;
  if (!p.link) return <div className={className} aria-label={aria}>{inner}</div>;
  return ext
    ? <a href={p.link} target="_blank" rel="noopener noreferrer sponsored" className={className} onClick={click} aria-label={aria}>{inner}</a>
    : <Link to={p.link} className={className} onClick={click} aria-label={aria}>{inner}</Link>;
}

/** « À la une » : vraies annonces GET /api/v1/promos?placement=app_home. Vide ou erreur : section masquée. */
function Featured({ c, i, items }) {
  const [active, setActive] = useState(0);
  const track = useRef(null);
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
        {items.map((p, k) => <PromoCard key={p.id} p={p} c={c} className={s.ad} label={c.slide(k + 1, items.length)} />)}
      </div>
      {items.length > 1 && (
        <div className={s.dots}>
          {items.map((p, k) => <button key={p.id} type="button" className={`${s.dot} ${k === active ? s.dotOn : ""}`} aria-label={c.slide(k + 1, items.length)} aria-current={k === active ? "true" : undefined} onClick={() => go(k)} />)}
        </div>
      )}
    </section>
  );
}

/** Fil mêlé, comme dans l'app : une annonce après chaque groupe de 3 restaurants (jamais d'annonce seule). */
function mix(restos, promos) {
  const out = []; let k = 0;
  restos.forEach((r, n) => { out.push({ r }); if ((n + 1) % 3 === 0 && k < promos.length) out.push({ promo: promos[k++] }); });
  return out;
}

/** « Une petite faim ? » : restaurants de GET /api/v1/restaurant/home (featured) avec photo. Rien de vrai : section masquée. */
function Hungry({ c, i, promos = [] }) {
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
        {mix(list, promos).map((x) => x.promo
          ? <PromoCard key={`p${x.promo.id}`} p={x.promo} c={c} className={`${s.ad} ${s.feedAd}`} />
          : (
            <Link key={x.r.id} to={`/restaurant/r/${x.r.slug}`} className={s.resto}>
              <img src={x.r.src} alt="" loading="lazy" />
              <span>{x.r.name}</span>
            </Link>
          ))}
      </div>
    </section>
  );
}

/** Raccourcis vers de vraies pages du site (aucune donnée affichée). */
function Shortcuts({ c, lang, i }) {
  return (
    <section className={`${s.section} ${s.reveal}`} style={{ "--i": i }} aria-labelledby="rf-shortcuts">
      <SectionHead Icon={Zap} title={c.shortcuts} id="rf-shortcuts" />
      <ul className={s.chips}>
        {SHORTCUTS.map((x) => {
          const Icon = SHORTCUT_ICONS[x.icon];
          return (
            <li key={x.key}>
              <Link to={x.to} className={s.chip}>
                <span className={s.chipIcon} aria-hidden="true"><Icon size={18} strokeWidth={2} /></span>
                <span className={s.chipLabel}>{x[lang] || x.fr}</span>
                <ArrowRight size={15} className={s.chipArrow} aria-hidden="true" />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** « À découvrir » : deux services disponibles, grandes cartes photo (photos libres prises en Afrique). */
function Discover({ c, lang, i }) {
  return (
    <section className={`${s.section} ${s.reveal}`} style={{ "--i": i }} aria-labelledby="rf-discover">
      <SectionHead Icon={Compass} title={c.discover} id="rf-discover" />
      <div className={s.discover}>
        {DISCOVER.map((d) => {
          const t = d[lang] || d.fr;
          const ph = PHOTOS[d.photo];
          return (
            <Link key={d.key} to={d.to} className={s.story} aria-label={`${t.kicker}, ${t.title}. ${t.cta}`}>
              <Image className={s.storyImg} src={ph.src} alt="" fill sizes="(min-width: 1024px) 600px, 100vw" style={{ objectPosition: ph.pos }} />
              <span className={s.storyShade} aria-hidden="true" />
              <span className={s.storyBody}>
                <span className={s.storyKicker}>{t.kicker}</span>
                <span className={s.storyTitle}>{t.title}</span>
                <span className={s.storyText}>{t.text}</span>
                <span className={s.storyCta}>{t.cta}<ArrowRight size={16} aria-hidden="true" /></span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

/** Bande boutique : une vraie boutique de GET /api/v1/shopping/home et ses produits avec photo. Rien de vrai : masquée. */
function ShopBand({ c, i }) {
  const [band, setBand] = useState(null);
  useEffect(() => {
    let on = true;
    api.shop.home().then((d) => {
      if (!on || !d) return;
      const seen = new Set();
      const products = [...(d.featured || []), ...(d.best_sellers || []), ...(d.newest || [])]
        .filter((p) => p && p.id && p.title && !seen.has(p.id) && seen.add(p.id))
        .map((p) => ({ ...p, src: p.image ? uploadUrl(p.image) : null })).filter((p) => p.src);
      for (const shop of d.shops || []) {
        if (!shop?.slug || !shop.name) continue;
        const items = products.filter((p) => p.shop?.id === shop.id);
        if (items.length) { setBand({ shop, items: items.slice(0, 12), logo: shop.logo ? uploadUrl(shop.logo) : null }); return; }
      }
    }).catch(() => {});
    return () => { on = false; };
  }, []);
  if (!band) return null;
  const { shop, items, logo } = band;
  return (
    <section className={`${s.section} ${s.band} ${s.reveal}`} style={{ "--i": i }} aria-labelledby="rf-shop">
      <div className={s.bandHead}>
        {logo ? <img className={s.bandLogo} src={logo} alt="" /> : <span className={s.badge} aria-hidden="true"><ShoppingBag size={22} /></span>}
        <div className={s.bandTitle}><h2 id="rf-shop">{shop.name}</h2>{(shop.city || shop.tagline) && <p>{shop.city || shop.tagline}</p>}</div>
        <Link to={`/shopping/boutique/${shop.slug}`} className={s.bandLink}>{c.seeShop}<ArrowRight size={14} aria-hidden="true" /></Link>
      </div>
      <div className={s.bandTrack}>
        {items.map((p) => (
          <Link key={p.id} to={`/shopping/produit/${p.id}`} className={s.product}>
            <span className={s.productImg}><img src={p.src} alt="" loading="lazy" /></span>
            <span className={s.productTitle}>{p.title}</span>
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
  // Date du jour et salutation selon l'heure : calculées après le montage (heure locale du visiteur, aucun écart d'hydratation).
  const [now, setNow] = useState(null);
  useEffect(() => { setNow(new Date()); }, []);
  const today = now ? now.toLocaleDateString(lang === "en" ? "en-GB" : "fr-FR", { weekday: "long", day: "numeric", month: "long" }) : null;
  const greet = now && now.getHours() >= 18 ? c.evening : c.hello;
  // Annonces réelles (placement app_home) : les 3 premières dans « À la une », les suivantes mêlées au fil restaurants.
  const [promos, setPromos] = useState([]);
  useEffect(() => {
    let on = true;
    api.promos.serve("app_home", 8).then((r) => on && Array.isArray(r) && setPromos(r.filter((p) => p && p.id && p.title))).catch(() => {});
    return () => { on = false; };
  }, []);

  return (
    <div className={s.root} data-rf={theme}>
      <div className={s.inner}>
        <header className={`${s.hello} ${s.reveal}`} style={{ "--i": 0 }}>
          {today && <p className={s.date}>{today}</p>}
          <h1>{greet}{first ? `, ${first}` : ""}</h1>
          <p className={s.sub}>{c.sub}</p>
        </header>
        <section aria-label={c.services} className={s.reveal} style={{ "--i": 1 }}>
          <ServiceGrid lang={lang} c={c} onAll={() => setAll(true)} />
        </section>
        <Shortcuts c={c} lang={lang} i={2} />
        <Featured c={c} i={3} items={promos.slice(0, 3)} />
        <Discover c={c} lang={lang} i={4} />
        <Hungry c={c} i={5} promos={promos.slice(3)} />
        <ShopBand c={c} i={6} />
      </div>
      <AllServicesSheet open={all} onClose={() => setAll(false)} lang={lang} c={c} />
    </div>
  );
}
