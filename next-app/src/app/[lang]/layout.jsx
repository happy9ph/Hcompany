// SPIKE M3 — racine du sous-arbre préfixé par la langue : /fr/… et /en/…
// <html lang> vient du paramètre d'URL (aucune lecture de cookie ni d'en-tête) : la page peut donc être prérendue.
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "../globals.css";
import { notFound } from "next/navigation";
import Providers from "../(legacy)/providers.jsx";

// dynamicParams reste à true : `false` s'appliquerait aussi aux segments [id]/[slug] sous-jacents et ferait 404 sur tout id non prégénéré.
export function generateStaticParams() { return [{ lang: "fr" }, { lang: "en" }]; }
export const metadata = {
  title: "H-Company (fondation Next.js)",
  description: "Environnement de migration — non destiné au public.",
  robots: { index: false, follow: false },
};
const THEME_SCRIPT = `(function(){try{var m=(document.cookie.match(/(?:^|; )hc_theme=([^;]*)/)||[])[1];m=m?decodeURIComponent(m):"system";var d=m==="dark"||(m==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(_){}})();`;

export default async function LangRootLayout({ children, params }) {
  const { lang } = await params;
  if (lang !== "fr" && lang !== "en") notFound(); // /xx/… → 404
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
