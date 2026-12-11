"use client";
import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Link } from "@/port/router.jsx";
import { Check, ChevronLeft, Cookie, Lock, MapPin, SlidersHorizontal, Sparkles } from "lucide-react";
import { consent } from "@/port/lib/memStore.js";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { REGION_LIST, useRegion } from "@/port/context/RegionContext.jsx";
import s from "../assistant/assistant.module.css";

const COPY = {
  fr: {
    kicker: "Confidentialité", title: "Vos données, vos choix.",
    text: "H-Company utilise un cookie de session indispensable et, si vous l'acceptez, des cookies de préférence (langue, thème, pays). Aucun cookie publicitaire, aucun suivi.",
    short: "Un cookie de session indispensable et, si vous acceptez, vos préférences. Aucun suivi publicitaire.",
    more: "Politique de confidentialité", accept: "Tout accepter", essential: "Essentiels seulement", customize: "Personnaliser", save: "Enregistrer mes choix", back: "Retour",
    region: "Votre région", regionHelp: "Estimée d'après votre réseau ou votre fuseau horaire. Aucune position précise n'est demandée.", country: "Pays", currency: "Devise", change: "Modifier",
    essTitle: "Essentiels", essText: "Session sécurisée, protection de votre compte et panier (identifiants des plats et quantités, 7 jours).", always: "Toujours actifs",
    prefTitle: "Préférences", prefText: "Mémorise la langue, le thème, le pays et la devise pour votre prochaine visite.",
    noAds: "Aucune publicité", noTrack: "Aucun traceur",
  },
  en: {
    kicker: "Privacy", title: "Your data, your choice.",
    text: "H-Company uses one essential session cookie and, if you accept, preference cookies (language, theme, country). No advertising cookies, no tracking.",
    short: "One essential session cookie and, if you accept, your preferences. No ad tracking.",
    more: "Privacy policy", accept: "Accept all", essential: "Essential only", customize: "Customize", save: "Save my choices", back: "Back",
    region: "Your region", regionHelp: "Estimated from your network or time zone. We never ask for your precise location.", country: "Country", currency: "Currency", change: "Change",
    essTitle: "Essential", essText: "Secure session, account protection and your cart (dish ids and quantities, 7 days).", always: "Always on",
    prefTitle: "Preferences", prefText: "Remembers your language, theme, country and currency for your next visit.",
    noAds: "No ads", noTrack: "No trackers",
  },
};

function Switch({ on, onChange, label, disabled }) {
  return (
    <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange?.(!on)}
      className={`relative h-[26px] w-[44px] shrink-0 rounded-full transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-coffee ${on ? "bg-coffee" : "bg-latte-light"} ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}>
      <span className={`absolute top-[3px] left-[3px] h-5 w-5 rounded-full bg-white shadow-[0_1px_3px_rgba(0,0,0,0.25)] transition-transform duration-200 ${on ? "translate-x-[18px]" : ""}`} />
    </button>
  );
}

/**
 * Bandeau de consentement, nouvelle présentation (palette bleu ardoise de /infos, comme l'assistante).
 * Logique identique à port/components/ui/CookieNotice.jsx : valeurs "all" / "essential" dans hc_consent (consent.set),
 * événement hc:consent, réglage région/devise, variable --hc-cookie et marge basse de la page sur mobile.
 */
export default function CookieConsent() {
  const { lang } = useLanguage();
  const c = COPY[lang === "en" ? "en" : "fr"];
  const region = useRegion();
  const [open, setOpen] = useState(() => !consent.get());
  const [panel, setPanel] = useState(false);
  const [prefs, setPrefs] = useState(true);
  const ref = useRef(null);
  const panelId = useId();

  useEffect(() => {
    if (!open || typeof window === "undefined" || !window.matchMedia) return undefined;
    const mq = window.matchMedia("(max-width: 639px)");
    const root = document.documentElement;
    const apply = () => {
      const h = mq.matches && ref.current ? `${ref.current.offsetHeight}px` : "";
      document.body.style.paddingBottom = h;
      if (h) root.style.setProperty("--hc-cookie", h); else root.style.removeProperty("--hc-cookie");
    };
    apply();
    const ro = typeof ResizeObserver !== "undefined" && ref.current ? new ResizeObserver(apply) : null;
    ro?.observe(ref.current);
    mq.addEventListener?.("change", apply);
    return () => { ro?.disconnect(); mq.removeEventListener?.("change", apply); document.body.style.paddingBottom = ""; root.style.removeProperty("--hc-cookie"); };
  }, [open]);

  if (!open) return null;
  const choose = (v) => { consent.set(v); setOpen(false); window.dispatchEvent(new Event("hc:consent")); };
  const L = lang === "en" ? "en" : "fr";
  const selectCls = "w-full appearance-none rounded-xl border border-line bg-surface px-3 py-2.5 text-[13.5px] text-ink focus-visible:outline-2 focus-visible:outline-coffee";
  const primary = "inline-flex items-center justify-center gap-1.5 rounded-full bg-coffee text-on-coffee text-[14px] font-semibold px-4 py-3 shadow-[0_6px_16px_-6px_rgba(42,68,98,0.6)] hover:brightness-110 active:scale-[0.98] transition";
  const secondary = "inline-flex items-center justify-center gap-1.5 rounded-full bg-latte-soft text-ink text-[14px] font-semibold px-4 py-3 hover:bg-latte-light active:scale-[0.98] transition";

  return (
    <div className={s.root}>
      <motion.div ref={ref} role="dialog" aria-modal="false" aria-labelledby={`${panelId}-t`}
        initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.3 }}
        className={`${s.panel} fixed inset-x-0 bottom-0 sm:inset-x-auto sm:left-6 sm:bottom-6 sm:w-[420px] z-[60] max-h-[85vh] overflow-y-auto rounded-t-[24px] sm:rounded-[22px] border border-line bg-surface text-ink`}>

        {/* En-tête : bande ardoise avec pictogramme, comme l'assistante */}
        <div className={`${s.hero} px-5 sm:px-6 pt-4 pb-4 sm:pt-5 sm:pb-5`}>
          <div className="relative z-[1] flex items-center gap-3">
            <span className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-2xl bg-white/12 ring-1 ring-white/20 backdrop-blur"><Cookie size={20} aria-hidden="true" /></span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/65">{c.kicker}</p>
              <h2 id={`${panelId}-t`} className="text-[17px] sm:text-[19px] font-semibold tracking-[-0.01em] leading-tight">{c.title}</h2>
            </div>
          </div>
          <div className="relative z-[1] mt-3 hidden sm:flex gap-2 text-[11.5px] font-medium">
            {[c.noAds, c.noTrack].map((t) => <span key={t} className="inline-flex items-center gap-1 rounded-full bg-white/10 ring-1 ring-white/15 px-2.5 py-1"><Check size={12} aria-hidden="true" />{t}</span>)}
          </div>
        </div>

        <div className="px-5 sm:px-6 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:pb-6">
          <AnimatePresence mode="wait" initial={false}>
            {!panel ? (
              <motion.div key="main" initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.18 }}>
                <p className="text-[13.5px] leading-relaxed text-ink-soft">
                  <span className="sm:hidden">{c.short} </span><span className="hidden sm:inline">{c.text} </span>
                  <Link to="/confidentialite" className="font-medium text-coffee-dark underline decoration-coffee/30 underline-offset-[3px] hover:decoration-coffee">{c.more}</Link>
                </p>

                <div className="hidden sm:flex mt-4 items-center gap-3 rounded-2xl border border-line bg-cream px-3.5 py-3 text-[13px]">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-surface text-coffee border border-line"><MapPin size={15} aria-hidden="true" /></span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[11.5px] text-ink-faint">{c.region}</span>
                    <span className="block font-semibold truncate">{region.info.flag} {region.info.name[L]} · {region.currency}</span>
                  </span>
                  <button type="button" onClick={() => setPanel(true)} className="text-[12.5px] font-semibold text-coffee-dark hover:underline">{c.change}</button>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 [&>button]:flex-1 [&>button]:basis-[140px] [&>button]:whitespace-nowrap">
                  <button type="button" onClick={() => choose("all")} className={primary}>{c.accept}</button>
                  <button type="button" onClick={() => choose("essential")} className={secondary}>{c.essential}</button>
                </div>
                <button type="button" onClick={() => setPanel(true)} aria-expanded="false" aria-controls={panelId} className="mt-2 w-full inline-flex items-center justify-center gap-1.5 rounded-full py-2 text-[13px] font-semibold text-ink-soft hover:text-ink transition-colors">
                  <SlidersHorizontal size={14} aria-hidden="true" />{c.customize}
                </button>
              </motion.div>
            ) : (
              <motion.div key="panel" id={panelId} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }} transition={{ duration: 0.18 }}>
                <div className="rounded-2xl border border-line divide-y divide-line overflow-hidden">
                  <div className="flex items-start gap-3 p-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-latte-soft text-coffee-dark"><Lock size={14} aria-hidden="true" /></span>
                    <div className="min-w-0 flex-1"><p className="text-[13.5px] font-semibold">{c.essTitle}</p><p className="text-[12px] leading-snug text-ink-soft mt-0.5">{c.essText}</p></div>
                    <span className="shrink-0 rounded-full bg-latte-soft px-2 py-0.5 text-[10.5px] font-semibold text-coffee-dark">{c.always}</span>
                  </div>
                  <div className="flex items-start gap-3 p-3.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-latte-soft text-coffee-dark"><Sparkles size={14} aria-hidden="true" /></span>
                    <div className="min-w-0 flex-1"><p className="text-[13.5px] font-semibold">{c.prefTitle}</p><p className="text-[12px] leading-snug text-ink-soft mt-0.5">{c.prefText}</p></div>
                    <Switch on={prefs} onChange={setPrefs} label={c.prefTitle} />
                  </div>
                  <div className="p-3.5">
                    <p className="flex items-center gap-1.5 text-[13.5px] font-semibold"><MapPin size={14} className="text-coffee" aria-hidden="true" />{c.region}</p>
                    <p className="text-[12px] leading-snug text-ink-soft mt-0.5">{c.regionHelp}</p>
                    <div className="mt-2.5 grid grid-cols-[1fr_auto] gap-2">
                      <label className="block"><span className="sr-only">{c.country}</span>
                        <select value={region.country} onChange={(e) => region.setCountry(e.target.value)} className={selectCls}>
                          {REGION_LIST.map((r) => <option key={r.code} value={r.code}>{r.flag} {r.name[L]}</option>)}
                        </select></label>
                      <label className="block"><span className="sr-only">{c.currency}</span>
                        <select value={region.currency} onChange={(e) => region.setCurrency(e.target.value)} className={selectCls}>
                          {["ZMW", "USD", "CDF", "EUR", "ZAR", "GBP"].map((cu) => <option key={cu} value={cu}>{cu}</option>)}
                        </select></label>
                    </div>
                  </div>
                </div>
                <div className="mt-4 grid grid-cols-[auto_1fr] gap-2">
                  <button type="button" onClick={() => setPanel(false)} aria-expanded="true" aria-controls={panelId} className={`${secondary} px-4`}><ChevronLeft size={15} aria-hidden="true" />{c.back}</button>
                  <button type="button" onClick={() => choose(prefs ? "all" : "essential")} className={primary}><Check size={15} aria-hidden="true" />{c.save}</button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}
