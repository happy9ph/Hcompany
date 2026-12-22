"use client";
// Port du ThemeContext Vite (même API : mode, effective, setMode, cookie hc_theme).
// Différence voulue : l'état initial est identique côté serveur et client ("system"), pas d'écart d'hydratation.
// Le script inline de layout.jsx pose la classe .dark avant la première peinture ; le cookie est ensuite lu dans un effet de
// mise en page (avant peinture) et la classe n'est appliquée qu'avec le vrai mode : jamais avec « system » par défaut,
// ce qui faisait clignoter la page quand le choix de la personne diffère du réglage de son appareil.
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useState } from "react";
import { cookie } from "@/lib/memStore.js";

const ThemeContext = createContext(null);
const KEY = "hc_theme"; // "light" | "dark" | "system"
const prefersDark = () => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
const effectiveOf = (mode) => (mode === "system" ? (prefersDark() ? "dark" : "light") : mode);

function apply(next) {
  document.documentElement.classList.toggle("dark", next === "dark");
  document.documentElement.style.colorScheme = next;
}

export function ThemeProvider({ children }) {
  const [mode, setModeState] = useState("system");
  const [effective, setEffective] = useState("light");

  const show = useCallback((m) => { const next = effectiveOf(m); setModeState(m); setEffective(next); apply(next); }, []);
  useLayoutEffect(() => { const saved = cookie.get(KEY); show(saved === "light" || saved === "dark" ? saved : "system"); }, [show]);
  useEffect(() => {
    if (mode !== "system" || !window.matchMedia) return undefined;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const h = () => show("system");
    mql.addEventListener("change", h);
    return () => mql.removeEventListener("change", h);
  }, [mode, show]);

  const setMode = useCallback((next) => { show(next); cookie.set(KEY, next); }, [show]);
  return <ThemeContext.Provider value={{ mode, effective, setMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme doit être utilisé à l'intérieur d'un <ThemeProvider>.");
  return ctx;
}
