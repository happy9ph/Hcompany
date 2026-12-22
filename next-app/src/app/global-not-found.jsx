// M3 Phase 2 / M1 (N-5) — 404 des URL inconnues, car l'application a désormais plusieurs layouts racine
// ((legacy), fr, en, (neutral)) : sans ce fichier, Next ne sait pas quel layout appliquer. Fonction expérimentale
// (experimental.globalNotFound) : elle contourne les layouts, donc styles, polices et <html lang> sont gérés ici.
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "./globals.css";
import NotFoundPanel from "@/components/site/NotFoundPanel.jsx";
import { getRequestLang } from "@/lib/lang-server.js";

export const metadata = { title: "404 — H-Company", robots: { index: false, follow: false } };

export default async function GlobalNotFound() {
  const lang = await getRequestLang();
  return (
    <html lang={lang}>
      <body className="bg-cream text-ink font-sans antialiased">
        <NotFoundPanel lang={lang} />
      </body>
    </html>
  );
}
