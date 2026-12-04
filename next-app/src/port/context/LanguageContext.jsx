"use client";
import { cookie } from "../lib/memStore.js";
import { createContext, useContext, useState, useCallback, useEffect, useLayoutEffect } from "react";
import { translations } from "../i18n/translations.js";
import { startAutoTranslate } from "../i18n/autoTranslate.js";
import LanguageSwitchOverlay from "../components/ui/LanguageSwitchOverlay.jsx";

const LanguageContext = createContext(null);

// Port Next (M3 étape 3) : la langue initiale est décidée côté serveur (cookie hc_lang > Accept-Language > fr, voir
// src/lib/lang.js) et transmise par la prop `initialLang`. Le premier rendu serveur et le premier rendu client sont donc
// identiques : plus de bascule fr → en, plus d'écart d'hydratation dû à la langue du navigateur lue côté client.
export function LanguageProvider({ children, initialLang = "fr" }) {
  const [lang, setLangState] = useState(initialLang === "en" ? "en" : "fr");

  // useLayoutEffect : la traduction automatique est armée avant le premier affichage (un effet passif s'exécute après la
  // peinture, ce qui laissait apparaître une image en français avant la traduction).
  useLayoutEffect(() => {
    document.documentElement.lang = lang;
    if (lang === "en") return startAutoTranslate();
  }, [lang]);

  const setLang = useCallback((next) => {
    setLangState(next);
    cookie.set("hc_lang", next);
  }, []);

  // Utilisé par le bouton de bascule dans le footer : sauvegarde la langue
  // puis recharge complètement la page après un court spinner — plus sûr
  // qu'un simple changement d'état React pour garantir que tout le
  // contenu (y compris un composant qui lirait mal le contexte) reflète
  // bien la nouvelle langue.
  const [switching, setSwitching] = useState(false);
  const switchLanguage = useCallback((next) => {
    if (next === lang) return;
    setSwitching(true);
    cookie.set("hc_lang", next); // écrit seulement si le consentement le permet (memStore) ; sinon sans effet
    // M3-P2-M1 : sous /fr/… ou /en/…, la langue est dans l'URL → on navigue vers l'autre préfixe (aucun cookie requis).
    const here = window.location; const swapped = here.pathname.replace(/^\/(fr|en)(?=\/|$)/, `/${next}`);
    setTimeout(() => (swapped !== here.pathname ? window.location.assign(swapped + here.search + here.hash) : window.location.reload()), 450);
  }, [lang]);

  const toggleLang = useCallback(() => {
    setLang(lang === "fr" ? "en" : "fr");
  }, [lang, setLang]);

  // t("services.categories.security") -> parcourt le dictionnaire par clé
  // pointée. Si une clé manque, renvoie la clé elle-même (visible et facile
  // à repérer plutôt qu'un écran vide).
  const t = useCallback(
    (path) => {
      const parts = path.split(".");
      let node = translations[lang];
      for (const p of parts) {
        node = node?.[p];
        if (node === undefined) return path;
      }
      return node;
    },
    [lang]
  );

  return (
    <LanguageContext.Provider value={{ lang, setLang, toggleLang, switchLanguage, switching, t }}>
      {children}
      {switching && <LanguageSwitchOverlay />}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLanguage doit être utilisé à l'intérieur d'un <LanguageProvider>.");
  return ctx;
}
