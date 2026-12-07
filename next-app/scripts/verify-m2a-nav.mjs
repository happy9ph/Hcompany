// M2-A / T6 — parcours des liens : chaque page migrée sous /fr et /en (navigateur, liens rendus après hydratation), puis chaque lien interne
// trouvé est demandé en HTTP (GET, sans suivre les redirections). Lecture seule : GET uniquement, aucune session, aucun clic, aucune saisie.
// Usage : BASE=http://127.0.0.1:3500 [OUT=fichier.json] node scripts/verify-m2a-nav.mjs   (serveur `next start` SANS API_ORIGIN)
// Contrôles : (1) aucun double préfixe (/fr/fr, /en/fr…) ; (2) lien vers une route migrée valide → préfixé par la langue de la page ;
// (3) lien vers une route non migrée → sans préfixe ; (4) aucun lien interne en 404 ou 5xx ; (5) aucun lien préfixé dans l'autre langue.
import fs from "node:fs";
import { createRequire } from "node:module";
import { MIGRATED_ROUTES, SERVICE_SLUGS, PARTNER_SLUGS, H_SLUGS, matchMigrated, stripLang } from "../src/lib/migrated-routes.js";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE; if (!BASE) { console.error("BASE manquante"); process.exit(2); }
const sample = (p) => p === "/services/:slug" ? SERVICE_SLUGS.map((s) => `/services/${s}`) : p === "/partenaires/:slug" ? PARTNER_SLUGS.map((s) => `/partenaires/${s}`)
  : p === "/h/:slug" ? [`/h/${H_SLUGS[0]}`] : p === "/formations/:id" ? ["/formations/1"] : [p];
const PAGES = MIGRATED_ROUTES.flatMap((r) => sample(r.pattern));
const browser = await chromium.launch(); const fails = []; const links = new Map(); let pagesSeen = 0;
for (const lang of ["fr", "en"]) for (const p of PAGES) {
  const ctx = await browser.newContext({ locale: lang === "fr" ? "en-US" : "fr-FR" }); const page = await ctx.newPage(); // navigateur en langue OPPOSÉE
  const url = `${BASE}/${lang}${p}`;
  const res = await page.goto(url, { waitUntil: "load" }).catch(() => null); await page.waitForTimeout(1200);
  if (!res || res.status() !== 200) fails.push(`${lang}${p} : statut ${res?.status()}`);
  const hrefs = await page.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
  pagesSeen++;
  for (const h of hrefs) {
    if (!h || !h.startsWith("/") || h.startsWith("//")) continue;
    const pathOnly = h.split(/[?#]/)[0];
    if (/^\/(fr|en)\/(fr|en)(\/|$)/.test(pathOnly)) fails.push(`${lang}${p} : double préfixe ${h}`);
    const m = pathOnly.match(/^\/(fr|en)(?=\/|$)/);
    const bare = stripLang(pathOnly);
    if (m && m[1] !== lang) fails.push(`${lang}${p} : lien dans l'autre langue ${h}`);
    if (matchMigrated(bare) && !m) fails.push(`${lang}${p} : route migrée sans préfixe ${h}`);
    if (m && !matchMigrated(bare)) fails.push(`${lang}${p} : préfixe sur une route non migrée ${h}`);
    if (!links.has(pathOnly)) links.set(pathOnly, `${lang}${p}`);
  }
  await ctx.close();
}
await browser.close();
const statuses = {};
for (const [h, from] of links) {
  const r = await fetch(BASE + h, { redirect: "manual" }).catch(() => null);
  statuses[h] = r?.status ?? 0;
  if (!r || r.status === 404 || r.status >= 500) fails.push(`lien ${h} (vu sur ${from}) : statut ${r?.status}`);
}
for (const f of fails) console.log("ECHEC", f);
console.log(`${pagesSeen} pages parcourues (fr + en), ${links.size} liens internes distincts vérifiés en HTTP ; ${fails.length} échec(s)`);
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ base: BASE, pages: PAGES, statuses, fails }, null, 1));
process.exit(fails.length ? 1 : 0);
