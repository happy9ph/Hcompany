import { Suspense } from "react";
import PortProviders from "@/components/providers/SiteProviders.jsx";
import { getRequestLang } from "@/lib/lang-server.js";
// Pages reprises de Vite (src/port). Rendu 100 % client pour l'instant (voir docs/m3/SSR_SEO_ANALYSIS.md).
export default async function PortGroupLayout({ children }) {
  return <PortProviders clientOnly lang={await getRequestLang()}><Suspense fallback={null}>{children}</Suspense></PortProviders>;
}
