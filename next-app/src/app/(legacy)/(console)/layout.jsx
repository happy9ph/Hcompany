// Lot 2 : les pages de ce groupe sont les vraies pages Vite portées (plus les aperçus de la Phase 1) : mêmes fournisseurs que le groupe (port)
// (langue, région, toasts, session, panier, assistant), rendu 100 % client.
import { Suspense } from "react";
import PortProviders from "@/port/PortProviders.jsx";
import { getRequestLang } from "@/lib/lang-server.js";
export default async function Layout({ children }) {
  return <PortProviders clientOnly lang={await getRequestLang()}><Suspense fallback={null}>{children}</Suspense></PortProviders>;
}
