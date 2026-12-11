"use client";
import dynamic from "next/dynamic";
import { LanguageProvider } from "@/port/context/LanguageContext.jsx";
import { RegionProvider } from "@/port/context/RegionContext.jsx";
import { ToastProvider } from "@/port/context/ToastContext.jsx";
import { CartProvider } from "@/port/context/CartContext.jsx";
import { UserProvider } from "@/port/context/Usercontext.jsx";
import { HeadManager } from "@/port/components/ui/HeadManager.jsx";
import ScrollToTop from "@/port/components/ui/ScrollToTop.jsx";
import CookieNotice from "@/port/components/ui/CookieNotice.jsx";
import Chatbot from "@/components/chatbot/Assistant.jsx";
import ClientOnly from "@/port/ClientOnly.jsx";
import PortBanner from "@/port/PortBanner.jsx";

const FloatingPromo = dynamic(() => import("@/port/components/app/FloatingPromo.jsx"), { ssr: false });

// Copie de src/port/PortProviders.jsx (refonte v4, décembre 2026) : seule différence, l'assistante Avila est la nouvelle
// version compacte en bleu ardoise (src/components/chatbot/Assistant.jsx). Le port reste intact ; les layouts importent
// ce fichier. Toute évolution de PortProviders.jsx doit être reportée ici.
// Providers et éléments globaux de App.jsx (Vite) : langue, région, toasts, utilisateur factice (aucune session),
// titres de page, remontée en haut, bandeau cookies, assistant (Avila), bannière promo.
// clientOnly=true : rendu 100 % client (voir docs/m3/SSR_SEO_ANALYSIS.md).
export default function SiteProviders({ children, clientOnly = false, lang = "fr" }) {
  // HeadManager/ScrollToTop lisent useSearchParams : ils ne sont montés qu'en mode client, pour ne pas faire basculer
  // l'accueil (rendu serveur conservé) en rendu client. L'accueil garde son <title> statique (metadata).
  const chrome = (<><FloatingPromo /><CookieNotice /><Chatbot />{clientOnly && <PortBanner />}</>);
  const body = (
    <LanguageProvider initialLang={lang}><RegionProvider><ToastProvider><UserProvider><CartProvider>
      {clientOnly ? <HeadManager><ScrollToTop />{children}{chrome}</HeadManager> : <>{children}{chrome}</>}
    </CartProvider></UserProvider></ToastProvider></RegionProvider></LanguageProvider>
  );
  return clientOnly ? <ClientOnly>{body}</ClientOnly> : body;
}
