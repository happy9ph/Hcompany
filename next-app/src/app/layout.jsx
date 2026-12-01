import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "./globals.css";
import Providers from "./providers.jsx";

export const metadata = {
  title: "H-Company (fondation Next.js)",
  description: "Environnement de migration — non destiné au public.",
  robots: { index: false, follow: false }, // la preview ne doit jamais être indexée
};

// Anti-flash du thème : lit le cookie hc_theme avant la première peinture.
const THEME_SCRIPT = `(function(){try{var m=(document.cookie.match(/(?:^|; )hc_theme=([^;]*)/)||[])[1];m=m?decodeURIComponent(m):"system";var d=m==="dark"||(m==="system"&&window.matchMedia&&window.matchMedia("(prefers-color-scheme: dark)").matches);var e=document.documentElement;e.classList.toggle("dark",d);e.style.colorScheme=d?"dark":"light"}catch(_){}})();`;

export default function RootLayout({ children }) {
  return (
    <html lang="fr" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body className="bg-cream text-ink font-sans antialiased"><Providers>{children}</Providers></body>
    </html>
  );
}
