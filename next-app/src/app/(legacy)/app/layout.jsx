import { Suspense } from "react";
import PortProviders from "@/components/providers/SiteProviders.jsx";
import AppShell from "@/port/components/app/AppShell.jsx";
import { OutletProvider } from "@/port/router.jsx";
import { getRequestLang } from "@/lib/lang-server.js";
// Coque /app reprise de Vite (AppShell + Outlet). Rendu client pour l'instant.
export default async function AppLayout({ children }) {
  return <PortProviders clientOnly lang={await getRequestLang()}><Suspense fallback={null}><OutletProvider outlet={children}><AppShell /></OutletProvider></Suspense></PortProviders>;
}
