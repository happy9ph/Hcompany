// M3 Phase 2 / M2-A — relevé HTTP + navigateur des routes du lot M2-A, identique « avant » et « après » (lecture seule : GET uniquement, aucune session, aucune écriture).
// Usage : BASE=http://127.0.0.1:3500 OUT=<fichier.json> [ROUTES=/interpretation,/conditions] [LANGS=fr,en] node scripts/verify-m2a.mjs
//   Lancer le serveur SANS API_ORIGIN (npx next start -p 3500).
// Pour chaque route : (1) HTTP sans préfixe (redirection ?), avec préfixe /fr et /en (statut, en-têtes de cache, Set-Cookie, Vary), avec requête ;
// (2) navigateur (Chromium, bureau 1440 et mobile 390) : 3 chargements, erreurs de console et d'hydratation, <html lang>, titre, h1, empreinte du texte, débordement horizontal.
import fs from "node:fs";
import crypto from "node:crypto";
import { createRequire } from "node:module";
const { chromium, devices } = createRequire(import.meta.url)("playwright");

const BASE = process.env.BASE;
const OUT = process.env.OUT || "";
if (!BASE) { console.error("BASE manquante"); process.exit(2); }
const ALL = ["/confidentialite", "/conditions", "/creer-un-compte", "/interpretation", "/bienvenue", "/partenaires/u-study", "/partenaires/lukondo", "/partenaires/confismila",
  "/services/cybersecurite", "/app", "/dashboard", "/settings", "/admin", "/agent"];
const ROUTES = (process.env.ROUTES ? process.env.ROUTES.split(",") : ALL);
const LANGS = (process.env.LANGS || "fr,en").split(",");
const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 16);

const head = async (p) => {
  const r = await fetch(BASE + p, { redirect: "manual" });
  await r.arrayBuffer();
  const g = (h) => r.headers.get(h);
  return { path: p, status: r.status, location: g("location"), cache: g("cache-control"), xnc: g("x-nextjs-cache"), vary: g("vary"), setCookie: r.headers.getSetCookie?.().length ? "oui" : "non" };
};

const result = { base: BASE, date: new Date().toISOString(), http: [], browser: [], summary: {} };

for (const r of ROUTES) {
  const row = { route: r, nu: await head(r), nuAvecRequete: await head(r + "?x=1&y=%C3%A9") };
  for (const l of LANGS) row[l] = await head(`/${l}${r}`);
  result.http.push(row);
}

const browser = await chromium.launch();
const errs = (arr) => arr.filter((t) => !/favicon|Failed to load resource: the server responded with a status of (404|401)/.test(t));
for (const [view, opts] of [["bureau", { viewport: { width: 1440, height: 900 } }], ["mobile", { ...devices["iPhone 13"] }]]) {
  const ctx = await browser.newContext(opts);
  for (const r of ROUTES) {
    for (const prefix of ["", ...LANGS.map((l) => `/${l}`)]) {
      const p = prefix + r;
      const runs = [];
      for (let i = 0; i < 3; i++) {
        const pg = await ctx.newPage();
        const consoleErrors = [];
        pg.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text().slice(0, 200)); });
        pg.on("pageerror", (e) => consoleErrors.push("PAGEERROR " + e.message.slice(0, 200)));
        let status = null;
        try { const resp = await pg.goto(BASE + p, { waitUntil: "networkidle", timeout: 30000 }); status = resp && resp.status(); await pg.waitForTimeout(500); } catch (e) { consoleErrors.push("GOTO " + e.message.slice(0, 120)); }
        const info = await pg.evaluate(() => ({
          lang: document.documentElement.lang, title: document.title, h1: (document.querySelector("h1")?.innerText || "").trim().slice(0, 120),
          text: document.body.innerText.replace(/\s+/g, " ").trim(), hscroll: document.documentElement.scrollWidth > window.innerWidth + 1,
        })).catch(() => ({ lang: "", title: "", h1: "", text: "", hscroll: false }));
        runs.push({ finalUrl: pg.url().replace(BASE, ""), status, lang: info.lang, title: info.title, h1: info.h1, textHash: sha(info.text), textLen: info.text.length, hscroll: info.hscroll, errors: errs(consoleErrors) });
        await pg.close();
      }
      const hydr = runs.flatMap((x) => x.errors).filter((t) => /hydrat|#418|#423|#425|did not match/i.test(t));
      result.browser.push({ view, path: p, finalUrl: runs[0].finalUrl, status: runs[0].status, lang: runs[0].lang, title: runs[0].title, h1: runs[0].h1, textHash: runs[0].textHash, textLen: runs[0].textLen,
        stable: new Set(runs.map((x) => x.textHash)).size === 1, hscroll: runs.some((x) => x.hscroll), consoleErrors: runs.flatMap((x) => x.errors).slice(0, 5), hydrationErrors: hydr.length });
    }
  }
  await ctx.close();
}
await browser.close();

result.summary = {
  routes: ROUTES.length, browserChecks: result.browser.length,
  consoleErrorPages: result.browser.filter((b) => b.consoleErrors.length).length,
  hydrationErrors: result.browser.reduce((n, b) => n + b.hydrationErrors, 0),
  horizontalOverflow: result.browser.filter((b) => b.hscroll).length,
  unstable: result.browser.filter((b) => !b.stable).length,
};
console.log(JSON.stringify(result.summary));
if (OUT) fs.writeFileSync(OUT, JSON.stringify(result, null, 1));
