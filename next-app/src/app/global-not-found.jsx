// M3 Phase 2 / M1 (N-5) — 404 des URL inconnues, car l'application a désormais plusieurs layouts racine
// ((legacy), [lang], (neutral)) : sans ce fichier, Next ne sait pas quel layout appliquer. Fonction expérimentale
// (experimental.globalNotFound) : elle contourne les layouts, donc styles, polices et <html lang> sont gérés ici.
import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/fraunces/opsz.css";
import "@fontsource-variable/fraunces/opsz-italic.css";
import "./globals.css";
import { getRequestLang } from "@/lib/lang-server.js";

export const metadata = { title: "404 — H-Company", robots: { index: false, follow: false } };

export default async function GlobalNotFound() {
  const lang = await getRequestLang();
  const en = lang === "en";
  return (
    <html lang={lang}>
      <body className="bg-cream text-ink font-sans antialiased">
        <main className="mx-auto max-w-content px-4 py-24 text-center">
          <h1 className="font-display text-5xl">404</h1>
          <p className="mt-3 text-ink-soft">{en ? "Page not found." : "Page introuvable."}</p>
          <a href="/" className="mt-6 inline-block underline">{en ? "Home" : "Accueil"}</a>
        </main>
      </body>
    </html>
  );
}
