"use client";
// Barre de navigation commune des pages d'application (boutique, logement, restaurant, transport, tourisme, compte, textes
// légaux…). Même langage visuel que InfosNav / HNav (verre dépoli, nom de marque, bouton principal en pilule) mais pleine
// largeur et de hauteur fixe (68 px) : les barres de service se collent juste dessous (top-[68px]).
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Banknote, Bus, ChevronDown, GraduationCap, Home, Languages, LayoutDashboard, LogOut, Menu, Mountain, Package, Settings as SettingsIcon, ShoppingBag, UtensilsCrossed, X } from "lucide-react";
import BrandName from "@/components/brand/BrandName.jsx";
import { Link, useLocation } from "@/port/router.jsx";
import { useUser } from "@/port/context/Usercontext.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import NotificationBell from "@/port/components/layout/NotificationBell.jsx";
import { homeFor } from "@/port/lib/home.js";

const EASE = [0.22, 1, 0.36, 1];
// [route de l'application, icône, nom, description fr, description en]
export const SITE_SERVICES = [
  ["/shopping", ShoppingBag, "H-Shopping", "Boutiques vérifiées", "Verified shops"],
  ["/restaurant", UtensilsCrossed, "H-Food", "Tables, plats et livraison", "Tables, dishes and delivery"],
  ["/logement", Home, "H-Logement", "Lodges, chambres, maisons", "Lodges, rooms, houses"],
  ["/transport", Bus, "H-Transport", "Billets de bus", "Bus tickets"],
  ["/transport/colis", Package, "H-Colis", "Envois et suivi", "Shipping and tracking"],
  ["/tourisme", Mountain, "H-Tourisme", "Excursions et guides", "Tours and guides"],
  ["/money", Banknote, "H-Money", "Transferts et factures", "Transfers and invoices"],
  ["/formations", GraduationCap, "H-Learning", "Cours en vidéo", "Video courses"],
  ["/interpretation", Languages, "H-Translate", "Interprètes", "Interpreters"],
];
const COPY = {
  fr: { services: "Services", learn: "Formations", about: "À propos", partner: "Devenir partenaire", menu: "Menu", close: "Fermer le menu", all: "Découvrir tous les services" },
  en: { services: "Services", learn: "Courses", about: "About", partner: "Become a partner", menu: "Menu", close: "Close menu", all: "Discover all services" },
};

/** Ferme un panneau au clic extérieur ou avec Échap. */
function useDismiss(open, close) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) close(); };
    const onKey = (e) => { if (e.key === "Escape") close(); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return ref;
}

function ServiceLink({ item, en, onClick }) {
  const [to, Icon, name, fr, eng] = item;
  return (
    <Link to={to} onClick={onClick} className="group flex items-center gap-3 rounded-2xl p-2.5 transition-colors hover:bg-latte-soft">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-latte-soft text-coffee transition-colors group-hover:bg-ink group-hover:text-cream"><Icon size={18} strokeWidth={1.75} aria-hidden="true" /></span>
      <span className="min-w-0"><span className="block text-sm font-semibold text-ink">{name}</span><span className="block truncate text-xs text-ink-faint">{en ? eng : fr}</span></span>
    </Link>
  );
}

export default function SiteNav() {
  const { t, lang } = useLanguage();
  const en = lang === "en";
  const c = COPY[lang] || COPY.fr;
  const { user, isAuthenticated, isLoading, signOut } = useUser();
  const { pathname } = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [services, setServices] = useState(false);
  const [profile, setProfile] = useState(false);
  const [sheet, setSheet] = useState(false);
  const servicesRef = useDismiss(services, () => setServices(false));
  const profileRef = useDismiss(profile, () => setProfile(false));

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => { setServices(false); setProfile(false); setSheet(false); }, [pathname]);
  useEffect(() => { // menu mobile : page figée derrière, Échap pour fermer
    if (!sheet) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") setSheet(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [sheet]);

  const displayName = user?.full_name || user?.email || "";
  const initial = displayName ? displayName[0].toUpperCase() : "";
  const spaceLabel = user?.role === "admin" ? t("nav.adminSpace") : user?.role === "agent" ? t("nav.agentSpace") : user?.role === "partner" ? t("nav.dashboard") : (t("nav.myApp") !== "nav.myApp" ? t("nav.myApp") : "Mon espace");
  const item = "flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm";
  const navLink = "rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-ink";

  return (
    <>
      <header className={`fixed inset-x-0 top-0 z-50 h-[68px] transition-colors duration-300 print:hidden ${scrolled || services ? "bg-cream/90 backdrop-blur-xl backdrop-saturate-150" : "bg-cream"}`}>
        <div className="mx-auto flex h-full max-w-content items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center text-[1.4rem] text-ink"><BrandName /></Link>

          <nav aria-label={c.menu} className="hidden items-center gap-1 lg:flex">
            <div ref={servicesRef}>
              <button type="button" onClick={() => setServices((v) => !v)} aria-expanded={services} aria-haspopup="true" className={`${navLink} inline-flex items-center gap-1.5 ${services ? "bg-latte-soft text-ink" : ""}`}>
                {c.services}<ChevronDown size={15} aria-hidden="true" className={`transition-transform ${services ? "rotate-180" : ""}`} />
              </button>
              <AnimatePresence>
                {services && (
                  <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2, ease: EASE }}
                    className="absolute left-1/2 top-[64px] w-[46rem] -translate-x-1/2 rounded-3xl bg-surface p-4 shadow-[0_40px_80px_-30px_rgba(17,27,39,0.45)] ring-1 ring-line">
                    <div className="grid grid-cols-3 gap-1">{SITE_SERVICES.map((s) => <ServiceLink key={s[0]} item={s} en={en} onClick={() => setServices(false)} />)}</div>
                    <Link to="/infos#explorer" onClick={() => setServices(false)} className="group mt-3 flex items-center justify-between rounded-2xl bg-cream px-4 py-3 text-sm font-semibold text-coffee">{c.all}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
            <Link to="/money" className={navLink}>H-Money</Link>
            <Link to="/formations" className={navLink}>{c.learn}</Link>
            <Link to="/infos#about" className={navLink}>{c.about}</Link>
          </nav>

          <div className="flex items-center gap-1.5">
            {isLoading ? <span className="h-9 w-9 animate-pulse rounded-full bg-ink/10" aria-hidden="true" /> : isAuthenticated ? (
              <>
                <NotificationBell />
                <div className="relative" ref={profileRef}>
                  <button type="button" onClick={() => setProfile((v) => !v)} aria-haspopup="menu" aria-expanded={profile} aria-label={displayName} className="flex h-10 w-10 items-center justify-center rounded-full bg-coffee text-sm font-semibold text-on-coffee ring-4 ring-latte-soft">{initial}</button>
                  <AnimatePresence>
                    {profile && (
                      <motion.div role="menu" initial={{ opacity: 0, scale: 0.96, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -6 }} transition={{ duration: 0.18, ease: EASE }}
                        className="absolute right-0 mt-3 w-64 origin-top-right overflow-hidden rounded-2xl bg-surface shadow-2xl ring-1 ring-line">
                        <div className="border-b border-line px-4 py-4"><p className="truncate text-sm font-semibold text-ink">{displayName}</p>{user?.email && <p className="truncate text-xs text-ink-faint">{user.email}</p>}</div>
                        <div className="py-1.5">
                          <Link to={homeFor(user)} role="menuitem" onClick={() => setProfile(false)} className={`${item} text-ink hover:bg-latte-soft`}><LayoutDashboard size={15} className="text-ink-soft" />{spaceLabel}</Link>
                          <Link to="/compte" role="menuitem" onClick={() => setProfile(false)} className={`${item} text-ink hover:bg-latte-soft`}><SettingsIcon size={15} className="text-ink-soft" />{t("nav.manageAccount")}</Link>
                          <button type="button" role="menuitem" onClick={() => { setProfile(false); signOut(); }} className={`${item} text-red-600 hover:bg-red-500/10`}><LogOut size={15} />{t("nav.logout")}</button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <Link to="/connexion" className="rounded-full px-3.5 py-2 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:ring-coffee-light lg:ring-0">{t("nav.signin")}</Link>
            )}
            <Link to="/infos#rejoindre" className="group ml-1 hidden items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark lg:inline-flex">{c.partner}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
            <button type="button" onClick={() => setSheet(true)} aria-label={c.menu} aria-expanded={sheet} className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink ring-1 ring-line lg:hidden"><Menu size={18} aria-hidden="true" /></button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {sheet && (
          <motion.div key="sheet" className="fixed inset-0 z-[200] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
            <div className="absolute inset-0 bg-ink-fixed/40 backdrop-blur-sm" onClick={() => setSheet(false)} aria-hidden="true" />
            <motion.div role="dialog" aria-modal="true" aria-label={c.menu} initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.35, ease: EASE }}
              className="absolute inset-x-3 top-3 max-h-[calc(100dvh-1.5rem)] overflow-y-auto rounded-[1.75rem] bg-surface p-4 shadow-2xl ring-1 ring-line">
              <div className="flex items-center justify-between pl-1">
                <span className="text-[1.4rem] text-ink"><BrandName /></span>
                <button type="button" autoFocus onClick={() => setSheet(false)} aria-label={c.close} className="flex h-10 w-10 items-center justify-center rounded-full bg-latte-soft text-ink"><X size={18} aria-hidden="true" /></button>
              </div>
              <div className="mt-4 grid gap-0.5 min-[420px]:grid-cols-2">{SITE_SERVICES.map((s) => <ServiceLink key={s[0]} item={s} en={en} onClick={() => setSheet(false)} />)}</div>
              <div className="mt-4 grid gap-2.5 border-t border-line pt-4">
                <Link to="/infos#rejoindre" onClick={() => setSheet(false)} className="flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-medium text-cream">{c.partner}<ArrowRight size={16} aria-hidden="true" /></Link>
                <Link to="/infos#about" onClick={() => setSheet(false)} className="flex items-center justify-center rounded-full px-6 py-3.5 text-sm font-medium text-ink ring-1 ring-line">{c.about}</Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
