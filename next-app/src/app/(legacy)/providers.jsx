"use client";
// Racine des providers clients. M1 : Theme seulement (sans dépendance au routeur).
// Language, Region, Toast, Progress, User, Cart arrivent en M3, dans l'ordre fixé par les dépendances réelles
// (Region après Language ; User et Progress sans React Router).
import { ThemeProvider } from "@/context/ThemeContext.jsx";

export default function Providers({ children }) {
  return <ThemeProvider>{children}</ThemeProvider>;
}
