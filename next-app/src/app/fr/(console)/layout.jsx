import { Suspense } from "react";
import PortProviders from "@/port/PortProviders.jsx";
// Lot 2 (20 déc. 2026) : page réelle reprise de Vite (src/port), rendu client. La langue vient de l'URL, jamais d'un cookie.
export default async function Layout({ children }) { const lang = "fr"; return <PortProviders clientOnly lang={lang}><Suspense fallback={null}>{children}</Suspense></PortProviders>; }
