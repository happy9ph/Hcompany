import { Suspense } from "react";
import PortProviders from "@/components/providers/SiteProviders.jsx";
// Pages reprises de Vite (src/port), rendu client. La langue vient de l'URL (params), jamais d'un cookie.
export default async function PortLangLayout({ children }) { const lang = "fr"; return <PortProviders clientOnly lang={lang}><Suspense fallback={null}>{children}</Suspense></PortProviders>; }
