// M3 Phase 2 / M1 — racine HTML des routes migrées : /fr/… et /en/…
// <html lang> vient du paramètre d'URL (aucune lecture de cookie ni d'en-tête) : les pages peuvent donc être prérendues.
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "../globals.css";
import { notFound } from "next/navigation";
import Providers from "../(legacy)/providers.jsx";
import { LANGS } from "@/lib/migrated-routes.js";

// Pas de `dynamicParams = false` ici : au niveau d'un layout il s'appliquerait aussi aux segments dynamiques enfants
// (constaté dans le prototype). Une langue inconnue est refusée par notFound() ci-dessous (vérification N-6b au rapport).
export function generateStaticParams() { return LANGS.map((lang) => ({ lang })); }
export const metadata = {
  title: "H-Company (fondation Next.js)",
  description: "Environnement de migration — non destiné au public.",
  robots: { index: false, follow: false },
};
const THEME_SCRIPT = `(function(){try{var m=(document.cookie.match(/(?:^|; )hc_theme=([^;]*)/)||[])[1];m=m?decodeURIComponent(m):"system";var d=m==="dark"||(m==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(_){}})();`;

export default async function LangRootLayout({ children, params }) {
  const { lang } = await params;
  if (!LANGS.includes(lang)) notFound(); // /xx/… → 404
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
