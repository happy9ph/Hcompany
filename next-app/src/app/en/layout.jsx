// M3 Phase 2 / M1 (corrective) — racine HTML des routes migrées sous /en/… : un dossier STATIQUE par langue (plus de segment dynamique [lang]).
// <html lang> est une constante du dossier (aucune lecture de cookie ni d'en-tête) : les pages peuvent donc être prérendues.
// Une langue inconnue ou en casse différente (/xx, /FR, /Fr) ne correspond à aucun dossier : 404 natif de Next, sans rendu ni entrée de cache.
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "../globals.css";
import { SITE_METADATA, SITE_VIEWPORT } from "@/lib/site-metadata.js";
import Providers from "../(legacy)/providers.jsx";

export const metadata = SITE_METADATA; // titre, description et icônes de Vite ; noindex hors production (HC_SITE_PUBLIC)
export const viewport = SITE_VIEWPORT;
const THEME_SCRIPT = `(function(){try{var m=(document.cookie.match(/(?:^|; )hc_theme=([^;]*)/)||[])[1];m=m?decodeURIComponent(m):"system";var d=m==="dark"||(m==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(_){}})();`;

export default async function LangRootLayout({ children }) {
  const lang = "en";
  return (
    <html lang={lang} suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body className="bg-cream text-ink font-sans antialiased">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[500] focus:bg-ink focus:text-cream focus:px-4 focus:py-2 focus:rounded-full focus:text-sm">{lang === "en" ? "Skip to main content" : "Aller au contenu principal"}</a>
        <Providers><div id="main-content">{children}</div></Providers>
      </body>
    </html>
  );
}
