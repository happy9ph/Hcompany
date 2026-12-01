"use client";
// Port du ThemeContext Vite (même API : mode, effective, setMode, cookie hc_theme).
// Différence voulue : l'état initial est identique côté serveur et client ("system"), puis le cookie est lu
// dans un effet — pas d'écart d'hydratation. Le flash est évité par le script inline de layout.jsx.
import { createContext, useCallback, useContext, useEffect, useState } from "react";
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

  useEffect(() => { const saved = cookie.get(KEY); if (saved === "light" || saved === "dark" || saved === "system") setModeState(saved); }, []);
  useEffect(() => { const next = effectiveOf(mode); setEffective(next); apply(next); }, [mode]);
  useEffect(() => {
    if (mode !== "system" || !window.matchMedia) return undefined;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const h = () => { const next = prefersDark() ? "dark" : "light"; setEffective(next); apply(next); };
    mql.addEventListener("change", h);
    return () => mql.removeEventListener("change", h);
  }, [mode]);

  const setMode = useCallback((next) => { setModeState(next); cookie.set(KEY, next); }, []);
  return <ThemeContext.Provider value={{ mode, effective, setMode }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme doit être utilisé à l'intérieur d'un <ThemeProvider>.");
  return ctx;
}
