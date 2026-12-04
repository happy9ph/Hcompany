import { Suspense } from "react";
import PortProviders from "@/port/PortProviders.jsx";
// Pages reprises de Vite (src/port). Rendu 100 % client pour l'instant (voir docs/m3/SSR_SEO_ANALYSIS.md).
export default function PortGroupLayout({ children }) {
  return <PortProviders clientOnly><Suspense fallback={null}>{children}</Suspense></PortProviders>;
}
