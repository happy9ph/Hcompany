import { Suspense } from "react";
import PortProviders from "@/components/providers/SiteProviders.jsx";
import AppShell from "@/port/components/app/AppShell.jsx";
import { OutletProvider } from "@/port/router.jsx";
// M2-A / T4 — coque /app reprise de Vite sous /{lang}/app : même arbre que le layout historique ((legacy)/app/layout.jsx),
// mais la langue est la CONSTANTE du dossier (aucune lecture de cookie ni d'en-tête : getRequestLang() n'est pas appelé), comme les pilotes M1.
export default async function AppLangLayout({ children }) { const lang = "en"; return <PortProviders clientOnly lang={lang}><Suspense fallback={null}><OutletProvider outlet={children}><AppShell /></OutletProvider></Suspense></PortProviders>; }
