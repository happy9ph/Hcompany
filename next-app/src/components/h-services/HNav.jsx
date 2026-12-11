"use client";
// Barre de navigation des pages de service /h/:slug, dérivée de InfosNav (/infos v4) : même pilule flottante en verre
// dépoli, repère de section actif, barre de progression et menu mobile. Différences : le logo ramène à /infos, un lien
// « Tous les services » est ajouté, et l'action principale est le vrai bouton du service (lien ou panneau de demande).
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { ArrowLeft, ArrowRight, LayoutDashboard, LogOut, Menu, Settings as SettingsIcon, X } from "lucide-react";
import { Link } from "@/port/router.jsx";
import { useUser } from "@/port/context/Usercontext.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import NotificationBell from "@/port/components/layout/NotificationBell.jsx";
import { homeFor } from "@/port/lib/home.js";

const EASE = [0.22, 1, 0.36, 1];

// Action principale : lien vers l'application du service, ou ouverture du panneau de demande.
function CtaButton({ ctaTo, onCta, onDone, className, children }) {
  if (ctaTo) return <Link to={ctaTo} onClick={onDone} className={className}>{children}</Link>;
  return <button type="button" onClick={() => { onDone?.(); onCta?.(); }} className={className}>{children}</button>;
}

export default function HNav({ links, cta, ctaTo, onCta, menuLabel, closeLabel, servicesLabel, backTo = "/infos#explorer" }) {
  const { t } = useLanguage();
  const { user, isAuthenticated, isLoading, signOut } = useUser();
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef(null);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Suivi de section : la section qui occupe la bande centrale de l'écran devient active.
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return undefined;
    let observer;
    const attach = () => {
      const els = links.map(([id]) => document.getElementById(id)).filter(Boolean);
      if (!els.length) return false;
      observer = new IntersectionObserver(
        (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
        { rootMargin: "-45% 0px -50% 0px" },
      );
      els.forEach((el) => observer.observe(el));
      return true;
    };
    // Les sections sont montées juste après l'hydratation : on réessaie brièvement.
    let tries = 0;
    const timer = setInterval(() => { if (attach() || ++tries > 20) clearInterval(timer); }, 150);
    return () => { clearInterval(timer); observer?.disconnect(); };
  }, [links]);

  useEffect(() => {
    if (!profileOpen) return undefined;
    const onDown = (e) => { if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false); };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [profileOpen]);

  // Menu mobile : bloque le défilement de la page et se ferme avec Échap.
  useEffect(() => {
    if (!open) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open]);

  const displayName = user?.full_name || user?.email || "";
  const initial = displayName ? displayName[0].toUpperCase() : "";
  const spaceLabel = user?.role === "admin" ? t("nav.adminSpace") : user?.role === "agent" ? t("nav.agentSpace") : user?.role === "partner" ? t("nav.dashboard") : (t("nav.myApp") !== "nav.myApp" ? t("nav.myApp") : "Mon espace");

  const account = isLoading ? (
    <span className="h-9 w-9 animate-pulse rounded-full bg-ink/10" aria-hidden="true" />
  ) : isAuthenticated ? (
    <div className="flex items-center gap-1.5">
      <NotificationBell />
      <div className="relative" ref={profileRef}>
        <button type="button" onClick={() => setProfileOpen((v) => !v)} aria-haspopup="menu" aria-expanded={profileOpen}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-coffee text-sm font-semibold text-on-coffee ring-4 ring-latte-soft transition-transform hover:scale-105">
          {initial}
        </button>
        <AnimatePresence>
          {profileOpen && (
            <motion.div role="menu" initial={{ opacity: 0, scale: 0.96, y: -6 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96, y: -6 }} transition={{ duration: 0.18, ease: EASE }}
              className="absolute right-0 mt-3 w-64 origin-top-right overflow-hidden rounded-2xl bg-surface shadow-2xl ring-1 ring-line">
              <div className="border-b border-line px-4 py-4">
                <p className="truncate text-sm font-semibold text-ink">{displayName}</p>
                {user?.email && <p className="truncate text-xs text-ink-faint">{user.email}</p>}
              </div>
              <div className="py-1.5">
                <Link to={homeFor(user)} role="menuitem" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink hover:bg-latte-soft"><LayoutDashboard size={15} className="text-ink-soft" />{spaceLabel}</Link>
                <Link to="/compte" role="menuitem" onClick={() => setProfileOpen(false)} className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-ink hover:bg-latte-soft"><SettingsIcon size={15} className="text-ink-soft" />{t("nav.manageAccount")}</Link>
                <button type="button" role="menuitem" onClick={() => { setProfileOpen(false); signOut(); }} className="flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-sm text-red-600 hover:bg-red-50"><LogOut size={15} />{t("nav.logout")}</button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  ) : (
    <Link to="/connexion" className="hidden rounded-full px-4 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-ink sm:inline-flex">{t("nav.signin")}</Link>
  );

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50 px-3 sm:px-5">
        <motion.span aria-hidden="true" style={{ scaleX: progress }} className="absolute inset-x-0 top-0 h-[2px] origin-left bg-coffee" />
        <div className={`mx-auto mt-2.5 flex max-w-[76rem] items-center justify-between gap-4 rounded-full py-2 pl-5 pr-2 transition-all duration-500 ease-out sm:mt-3 ${
          scrolled ? "bg-surface/75 shadow-[0_12px_40px_-18px_rgba(17,27,39,0.35)] ring-1 ring-line backdrop-blur-xl backdrop-saturate-150" : "bg-transparent ring-1 ring-transparent"}`}>
          <Link to="/infos" className="flex items-center gap-2.5 font-display text-xl tracking-tight text-ink">
            <span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink font-display text-base text-cream">H</span>
            <span className="hidden min-[380px]:inline">H-Company</span>
          </Link>

          <nav aria-label={menuLabel} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              <li><Link to={backTo} className="flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft transition-colors hover:text-ink"><ArrowLeft size={14} aria-hidden="true" />{servicesLabel}</Link></li>
              <li aria-hidden="true" className="mx-1 h-4 w-px bg-line" />
              {links.map(([id, label]) => (
                <li key={id} className="relative">
                  {active === id && (
                    <motion.span layoutId="h-nav-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} className="absolute inset-0 rounded-full bg-latte-soft" />
                  )}
                  <a href={`#${id}`} aria-current={active === id ? "true" : undefined}
                    className={`relative block rounded-full px-3.5 py-2 text-sm font-medium transition-colors ${active === id ? "text-ink" : "text-ink-soft hover:text-ink"}`}>{label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1.5">
            {account}
            <CtaButton ctaTo={ctaTo} onCta={onCta} className="group hidden items-center gap-1.5 rounded-full bg-ink px-5 py-2.5 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark sm:inline-flex">
              {cta}<ArrowRight size={15} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
            </CtaButton>
            <button type="button" onClick={() => setOpen(true)} aria-label={menuLabel} aria-expanded={open}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-surface text-ink ring-1 ring-line lg:hidden">
              <Menu size={18} aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div key="sheet" className="fixed inset-0 z-[80] lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }}>
            <div className="absolute inset-0 bg-ink-fixed/40 backdrop-blur-sm" onClick={() => setOpen(false)} aria-hidden="true" />
            <motion.div role="dialog" aria-modal="true" aria-label={menuLabel}
              initial={{ y: -24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -16, opacity: 0 }} transition={{ duration: 0.4, ease: EASE }}
              className="absolute inset-x-3 top-3 overflow-hidden rounded-[1.75rem] bg-surface p-5 shadow-2xl ring-1 ring-line">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2.5 font-display text-xl text-ink"><span aria-hidden="true" className="flex h-8 w-8 items-center justify-center rounded-xl bg-ink font-display text-base text-cream">H</span>H-Company</span>
                <button type="button" onClick={() => setOpen(false)} aria-label={closeLabel} className="flex h-10 w-10 items-center justify-center rounded-full bg-latte-soft text-ink"><X size={18} aria-hidden="true" /></button>
              </div>
              <ul className="mt-6">
                {links.map(([id, label], i) => (
                  <motion.li key={id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.06 + i * 0.04, duration: 0.35, ease: EASE }}>
                    <a href={`#${id}`} onClick={() => setOpen(false)} className="flex items-center justify-between border-b border-line py-4 font-display text-2xl text-ink">
                      {label}<ArrowRight size={18} aria-hidden="true" className="text-ink-faint" />
                    </a>
                  </motion.li>
                ))}
              </ul>
              <div className="mt-6 grid gap-2.5">
                <CtaButton ctaTo={ctaTo} onCta={onCta} onDone={() => setOpen(false)} className="flex items-center justify-center gap-2 rounded-full bg-ink px-6 py-3.5 text-base font-medium text-cream">{cta}<ArrowRight size={16} aria-hidden="true" /></CtaButton>
                <Link to={backTo} onClick={() => setOpen(false)} className="flex items-center justify-center rounded-full px-6 py-3.5 text-base font-medium text-ink ring-1 ring-line">{servicesLabel}</Link>
                {!isAuthenticated && <Link to="/connexion" onClick={() => setOpen(false)} className="flex items-center justify-center rounded-full px-6 py-3.5 text-base font-medium text-ink ring-1 ring-line">{t("nav.signin")}</Link>}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
