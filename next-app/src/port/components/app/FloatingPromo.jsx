"use client";
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "@/port/router.jsx";
import { ArrowUpRight, Megaphone, Minus } from "lucide-react";
import { api } from "../../lib/api.js";
import { consent } from "../../lib/memStore.js";

const THEME = { coffee: "var(--color-coffee)", gold: "var(--color-latte)", ink: "var(--color-ink)", cream: "var(--color-latte-light)" };
const SHOW_ON = ["/shopping", "/transport", "/logement", "/restaurant", "/tourisme", "/formations", "/interpretation", "/money"];
const REAPPEAR_MS = 45000; // une pub réduite revient d'elle-même, avec l'annonce suivante
const FIRST_MS = 1200;
const HOUSE = [
  { id: "h1", theme: "gold", title: "Votre pub ici", body: "Touchez des clients à Lusaka et Kinshasa.", cta_label: "Devenir partenaire", link: "/infos#rejoindre" },
  { id: "h2", theme: "coffee", title: "Facturez et soyez payé", body: "Générez une facture, payez en mobile money.", cta_label: "H-Money", link: "/app/factures" },
];

function placementFor(path) {
  if (path.startsWith("/app/transport") || path.startsWith("/transport")) return path.includes("colis") ? "app_colis" : "app_transport";
  if (path.startsWith("/app/colis")) return "app_colis";
  if (path.startsWith("/app/logement") || path.startsWith("/logement")) return "app_logement";
  if (path.startsWith("/app/money") || path.startsWith("/money")) return "app_money";
  return "app_home";
}

function AdLine({ ad }) {
  return (
    <>
      <span className="min-w-0 flex-1">
        <span className="block text-[10px] uppercase tracking-widest text-ink-faint leading-none mb-0.5">{ad.sponsored ? "Sponsorisé" : "H-Company"}</span>
        <span className="block truncate text-sm font-semibold text-ink">{ad.title}</span>
      </span>
      <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-ink text-cream text-xs font-semibold px-3.5 py-2">{ad.cta_label}<ArrowUpRight size={12} /></span>
    </>
  );
}

/** Pub flottante, toujours là : on peut la réduire (petite pastille), elle réapparaît seule et passe à l'annonce suivante. */
export default function FloatingPromo() {
  const { pathname } = useLocation();
  const eligible = SHOW_ON.some((p) => pathname === p || pathname.startsWith(p + "/"));
  const placement = placementFor(pathname);
  const [ads, setAds] = useState([]), [idx, setIdx] = useState(0), [open, setOpen] = useState(false), [ready, setReady] = useState(false);
  const counted = useRef(new Set());
  // la pub attend la réponse au bandeau cookies : jamais deux fenêtres l'une sur l'autre
  const [answered, setAnswered] = useState(() => !!consent.get());
  useEffect(() => { const on = () => setAnswered(true); window.addEventListener("hc:consent", on); return () => window.removeEventListener("hc:consent", on); }, []);

  useEffect(() => {
    setOpen(false); setReady(false); setIdx(0);
    if (!eligible || !answered) return undefined;
    let on = true, t;
    api.promos.serve(placement, 6).then((rows) => on && setAds(rows.length ? rows : HOUSE)).catch(() => on && setAds(HOUSE)).finally(() => { t = setTimeout(() => on && setReady(true), FIRST_MS); });
    return () => { on = false; clearTimeout(t); };
  }, [eligible, placement, answered]);

  // L'ouverture du service (photo + recherche) reste libre : l'annonce se déploie une fois la personne descendue dans la page.
  useEffect(() => {
    if (!ready) return undefined;
    const on = () => { if (window.scrollY > 420) { setOpen(true); window.removeEventListener("scroll", on); } };
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, [ready]);

  // mobile : l'annonce est une barre fine ancrée en bas (jamais par-dessus le contenu) ; la page réserve sa hauteur
  const [mobile, setMobile] = useState(() => typeof window !== "undefined" && !!window.matchMedia?.("(max-width: 639px)").matches);
  useEffect(() => {
    const mq = window.matchMedia?.("(max-width: 639px)");
    if (!mq) return undefined;
    const on = () => setMobile(mq.matches);
    mq.addEventListener?.("change", on);
    return () => mq.removeEventListener?.("change", on);
  }, []);
  const barRef = useRef(null);
  const showBar = mobile && open && eligible && ready;
  useEffect(() => { // --hc-ad : hauteur de la barre, pour que la bulle de chat se place au-dessus
    const root = document.documentElement;
    if (!showBar || !barRef.current) { root.style.removeProperty("--hc-ad"); return undefined; }
    const el = barRef.current, sync = () => root.style.setProperty("--hc-ad", `${el.offsetHeight}px`);
    sync();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(sync) : null;
    ro?.observe(el);
    return () => { ro?.disconnect(); root.style.removeProperty("--hc-ad"); };
  }, [showBar, idx]);

  // réduite → revient après un moment, avec la pub suivante
  useEffect(() => {
    if (!ready || open || !ads.length) return undefined;
    const t = setTimeout(() => { setIdx((i) => (i + 1) % ads.length); setOpen(window.scrollY > 420); }, REAPPEAR_MS);
    return () => clearTimeout(t);
  }, [ready, open, ads.length]);

  const ad = ads[idx % (ads.length || 1)];
  useEffect(() => { if (open && ad && !String(ad.id).startsWith("h") && !counted.current.has(ad.id)) { counted.current.add(ad.id); api.promos.seen(ad.id); } }, [open, ad]);
  if (!eligible || !ad || !ready) return null;

  const accent = THEME[ad.theme] || THEME.coffee;
  const ext = /^https?:/.test(ad.link);
  const real = !String(ad.id).startsWith("h");
  const click = () => real && api.promos.clicked(ad.id);
  const body = (
    <>
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5 rounded-l-2xl" style={{ background: accent }} />
      <span className="flex items-start gap-3 pl-2">
        <span className="min-w-0 flex-1">
          <span className="mb-1 block text-[11px] font-medium text-ink-faint">{ad.sponsored ? "Sponsorisé" : "H-Company"}</span>
          <span className="block text-[15px] font-semibold leading-snug text-ink pr-7">{ad.title}</span>
          {ad.body && <span className="hidden sm:block text-xs text-ink-soft mt-1 line-clamp-2">{ad.body}</span>}
          <span className="mt-2 sm:mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink text-cream text-xs font-semibold px-4 py-2">{ad.cta_label}<ArrowUpRight size={12} /></span>
        </span>
        {ad.image_url && <span aria-hidden="true" className="hidden sm:block h-16 w-16 shrink-0 rounded-xl bg-latte-soft" style={{ background: `url(${ad.image_url}) center/cover` }} />}
      </span>
    </>
  );
  const cls = "relative block rounded-2xl border border-line bg-surface p-3.5 sm:p-4 shadow-[0_8px_30px_rgba(0,0,0,.14)] hover:shadow-[0_10px_34px_rgba(0,0,0,.18)] transition-shadow";
  const pos = "fixed z-[45] bottom-[calc(var(--hc-bar,0px)+76px)] sm:bottom-[calc(var(--hc-bar,0px)+96px)]"; // au-dessus de la bulle de chat et de la barre de contact (--hc-bar) ; sm+ : au-dessus des notifications
  if (mobile && open) return (
    <>
      <div aria-hidden="true" className="h-16" />
      <aside ref={barRef} aria-label="Publicité" role="complementary" className="fixed inset-x-0 z-[45] bottom-[var(--hc-bar,0px)] border-t border-line bg-surface shadow-[0_-6px_24px_rgba(0,0,0,.10)]">
        <div className="relative flex items-center gap-3 pl-4 pr-12 py-2.5 min-h-[56px]">
          <span aria-hidden="true" className="absolute inset-y-0 left-0 w-1.5" style={{ background: accent }} />
          {ext
            ? <a href={ad.link} target="_blank" rel="noopener noreferrer sponsored" onClick={click} className="flex min-w-0 flex-1 items-center gap-3"><AdLine ad={ad} /></a>
            : <Link to={ad.link} onClick={click} className="flex min-w-0 flex-1 items-center gap-3"><AdLine ad={ad} /></Link>}
          <button onClick={() => setOpen(false)} aria-label="Réduire la publicité" className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-latte-soft text-ink flex items-center justify-center"><Minus size={14} /></button>
        </div>
      </aside>
    </>
  );
  if (!open) return (
    <button onClick={() => setOpen(true)} aria-label="Afficher la publicité" className={`${pos} left-3 sm:left-auto sm:right-24 inline-flex items-center gap-2 rounded-full bg-surface border border-line shadow-lg px-3.5 py-2 text-xs text-ink-soft hover:text-ink`}><Megaphone size={14} className="text-coffee" />{ad.sponsored ? "Sponsorisé" : "H-Company"}</button>
  );
  return (
    <aside aria-label="Publicité" role="complementary" className={`${pos} right-3 left-3 sm:left-auto sm:right-24 sm:w-80 animate-[hcfloat_.35s_ease-out]`}>
      <style>{"@keyframes hcfloat{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}"}</style>
      <div className="relative">
        {ext
          ? <a href={ad.link} target="_blank" rel="noopener noreferrer sponsored" onClick={click} className={cls}>{body}</a>
          : <Link to={ad.link} onClick={click} className={cls}>{body}</Link>}
        <button onClick={() => setOpen(false)} aria-label="Réduire la publicité" className="absolute top-2 right-2 w-7 h-7 rounded-full bg-latte-soft text-ink flex items-center justify-center hover:bg-latte-light"><Minus size={14} /></button>
      </div>
    </aside>
  );
}
