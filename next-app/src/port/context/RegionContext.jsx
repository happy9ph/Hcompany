"use client";
import { cookie } from "../lib/memStore.js";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api } from "../lib/api.js";
import { useLanguage } from "./LanguageContext.jsx";
import { countryCurrency, countryList, countryName } from "@/lib/countries.js";
import { ipCountry, timeZoneCountry } from "@/lib/geo.js";

const RegionContext = createContext(null);
const KEY = "hc_region";

/** Devises que le site sait afficher. */
export const CURRENCIES = ["ZMW", "USD", "CDF", "EUR", "ZAR", "GBP"];
const TZ_DELAY = 2500; // au-delà, on affiche le fuseau horaire en attendant la réponse du réseau

// Choix fait à la main : { v: 2, country?, currency?, detected }. « detected » = pays où la personne se trouvait à ce moment-là :
// dès qu'elle se trouve dans un autre pays, le pays choisi ne vaut plus et le pays réel reprend la main.
// L'ancien format (sans v) pouvait figer « Zambie » par défaut : il est ignoré.
function readStored() {
  try { const c = JSON.parse(cookie.get(KEY) || "null"); return c?.v === 2 ? c : null; } catch { return null; }
}

export function RegionProvider({ children }) {
  const { lang } = useLanguage();
  // Premier rendu identique au HTML serveur : pays inconnu (null), aucun pays affiché par défaut. Tout se résout après le montage.
  const [mounted, setMounted] = useState(false);
  const [detected, setDetected] = useState(null);
  const [resolved, setResolved] = useState(false);
  const [choice, setChoice] = useState(null);
  const [rates, setRates] = useState(null);

  useEffect(() => {
    let alive = true;
    setMounted(true);
    setChoice(readStored());
    const settle = (code) => { if (alive) { if (code) setDetected(code); setResolved(true); } };
    const timer = setTimeout(() => settle(timeZoneCountry()), TZ_DELAY);
    ipCountry().then((code) => { clearTimeout(timer); settle(code || timeZoneCountry()); });
    return () => { alive = false; clearTimeout(timer); };
  }, []);

  const keepsChoice = Boolean(choice?.country) && (choice.fresh || !detected || !choice.detected || choice.detected === detected);
  const country = !resolved && !choice?.fresh ? null : keepsChoice ? choice.country : detected;
  const currency = choice?.currency || (country ? countryCurrency(country) : "ZMW");
  const manual = Boolean(choice?.currency || keepsChoice);

  useEffect(() => { api.geo.rates().then((r) => setRates(r?.rates || null)).catch(() => {}); }, []);

  const choose = useCallback((next) => {
    setChoice({ ...next, fresh: true }); // fresh : choisi pendant cette visite, affiché sans attendre la détection
    cookie.set(KEY, JSON.stringify({ v: 2, ...next }));
  }, []);
  // Pays réel connu (ou corrigé par le réseau) après un choix fait pendant cette visite : on le note avec ce choix.
  useEffect(() => {
    if (!choice?.fresh || !detected || choice.detected === detected) return;
    const { fresh, ...rest } = choice;
    choose({ ...rest, detected });
  }, [choice, detected, choose]);
  const setCountry = useCallback((code) => choose({ country: code, detected }), [choose, detected]);
  const setCurrency = useCallback((cur) => choose({ ...(keepsChoice ? { country: choice.country } : {}), currency: cur, detected }), [choose, keepsChoice, choice, detected]);

  // Conversion d'affichage (sans marge : le prix payé reste celui de la devise du vendeur).
  const convert = useCallback((amount, from) => {
    if (!rates || !from || from === currency || amount == null) return amount;
    const a = rates[from]?.per_usd, b = rates[currency]?.per_usd;
    return a && b ? (Number(amount) / a) * b : amount;
  }, [rates, currency]);

  const format = useCallback((amount, cur = currency) => {
    try {
      const big = Math.abs(amount) >= 100 || cur === "CDF";
      return new Intl.NumberFormat(lang === "fr" ? "fr-FR" : "en-GB", { style: "currency", currency: cur, maximumFractionDigits: big ? 0 : 2, minimumFractionDigits: 0 }).format(amount);
    } catch { return `${Math.round(amount * 100) / 100} ${cur}`; }
  }, [lang, currency]);

  const info = useMemo(() => ({ name: { fr: countryName(country, "fr"), en: countryName(country, "en") }, currency }), [country, currency]);
  const countries = useMemo(() => (mounted ? countryList(lang) : []), [mounted, lang]);
  const value = useMemo(() => ({ country, currency, manual, resolved, countries, setCountry, setCurrency, convert, format, ratesReady: Boolean(rates), info }), [country, currency, manual, resolved, countries, setCountry, setCurrency, convert, format, rates, info]);
  return <RegionContext.Provider value={value}>{children}</RegionContext.Provider>;
}

export function useRegion() {
  const ctx = useContext(RegionContext);
  if (!ctx) throw new Error("useRegion doit être utilisé dans <RegionProvider>.");
  return ctx;
}

/** Prix affiché dans la devise du visiteur ; l'info-bulle rappelle le prix d'origine. */
export function Price({ amount, from = "ZMW", className = "" }) {
  const { convert, format, currency } = useRegion();
  if (amount == null) return null;
  const shown = convert(amount, from);
  return <span className={className} title={from !== currency ? `${format(amount, from)} (${from})` : undefined}>{format(shown)}</span>;
}
