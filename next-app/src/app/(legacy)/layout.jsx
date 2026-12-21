import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "../globals.css";
import { SITE_METADATA, SITE_VIEWPORT } from "@/lib/site-metadata.js";
import Providers from "./providers.jsx";
import { getRequestLang } from "@/lib/lang-server.js";

export const metadata = SITE_METADATA; // titre, description et icônes de Vite ; noindex hors production (HC_SITE_PUBLIC)
export const viewport = SITE_VIEWPORT;

// Anti-flash du thème : lit le cookie hc_theme avant la première peinture.
const THEME_SCRIPT = `(function(){try{var m=(document.cookie.match(/(?:^|; )hc_theme=([^;]*)/)||[])[1];m=m?decodeURIComponent(m):"system";var d=m==="dark"||(m==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(_){}})();`;

export default async function RootLayout({ children }) {
  const lang = await getRequestLang();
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
