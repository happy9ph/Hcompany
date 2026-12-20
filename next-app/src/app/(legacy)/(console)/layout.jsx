import { Suspense } from "react";
import PortProviders from "@/port/PortProviders.jsx";
import { getRequestLang } from "@/lib/lang-server.js";
// Lot 2 (20 déc. 2026) : la page de ce groupe est la page réelle reprise de Vite (src/port), comme le groupe (port).
// Le gabarit de la Phase 1 (ConsoleShell) n'est plus utilisé ici. Rendu client (voir docs/m3/SSR_SEO_ANALYSIS.md).
export default async function Layout({ children }) {
  return <PortProviders clientOnly lang={await getRequestLang()}><Suspense fallback={null}>{children}</Suspense></PortProviders>;
}
