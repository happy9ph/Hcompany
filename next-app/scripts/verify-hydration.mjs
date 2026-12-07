// Garde-fou M3 (étape 1) : aucune erreur de console / d'hydratation, sur chaque route, en FR puis en EN, 3 chargements chacun.
// Usage : npm run build && npx next start -p 3200   puis   BASE=http://127.0.0.1:3200 node scripts/verify-hydration.mjs
//   Options : RUNS=3 (chargements par langue) · ONLY=/infos,/formations (sous-ensemble) · CONCURRENCY=4
// Prérequis : Playwright + Chromium installés sur la machine (non ajouté aux dépendances du projet).
// Lecture seule : navigation HTTP uniquement, aucune saisie, aucun clic, aucun envoi.
import { createRequire } from "node:module";
import { ROUTES } from "../src/lib/routes-manifest.js";
const { chromium } = createRequire(import.meta.url)("playwright");

const BASE = process.env.BASE || "http://127.0.0.1:3200";
const RUNS = Number(process.env.RUNS || 3);
const CONC = Number(process.env.CONCURRENCY || 4);
const ONLY = process.env.ONLY ? process.env.ONLY.split(",") : null;
const EX = { slug: "demo", id: "1", code: "EX-1042", lessonId: "1", offerId: "1" };
const fill = (p) => p.replace(/:(\w+)/g, (_, k) => EX[k] || "exemple");
// Erreurs tierces tolérées et documentées (décision D-04 : OpenStreetMap conservé ; tuiles non joignables hors réseau réel).
const TOLERATED = [/tile\.openstreetmap\.org/, /Failed to load resource.*(tile|openstreetmap)/i];

const routes = [...new Set(ROUTES.filter((r) => r.kind === "page" || r.kind === "temporary").map((r) => fill(r.next)))].filter((p) => !ONLY || ONLY.includes(p));
const LANGS = [["fr", "fr-FR"], ["en", "en-US"]];
const jobs = routes.flatMap((p) => LANGS.flatMap(([lang, locale]) => Array.from({ length: RUNS }, (_, i) => ({ p, lang, locale, i }))));

const browser = await chromium.launch();
const failures = []; let done = 0; const queue = [...jobs];
async function worker() {
  while (queue.length) {
    const j = queue.shift();
    const ctx = await browser.newContext({ locale: j.locale, viewport: { width: 1280, height: 800 } });
    await ctx.addCookies([{ name: "hc_lang", value: j.lang, url: BASE }]);
    const page = await ctx.newPage(); const errs = []; const failedReq = [];
    page.on("requestfailed", (r) => failedReq.push(r.url()));
    page.on("console", (m) => { if (m.type() === "error" && !TOLERATED.some((re) => re.test(m.text()))) errs.push(m.text().slice(0, 200)); });
    page.on("pageerror", (e) => errs.push("PAGEERROR " + e.message.slice(0, 200)));
    try { await page.goto(BASE + j.p, { waitUntil: "load", timeout: 30000 }); await page.waitForTimeout(1200); } catch (e) { errs.push("NAVIGATION " + e.message.slice(0, 120)); }
    // « Failed to load resource: net::ERR_… » (échec réseau sans URL dans le message) : toléré seulement si toutes les requêtes échouées sont des tuiles OpenStreetMap. Les réponses HTTP 4xx/5xx ne sont jamais tolérées.
    const onlyTiles = failedReq.length > 0 && failedReq.every((u) => /tile\.openstreetmap\.org/.test(u));
    for (let k = errs.length - 1; k >= 0; k--) if (onlyTiles && /^Failed to load resource: net::ERR_/.test(errs[k])) errs.splice(k, 1);
    if (errs.length) failures.push({ route: j.p, lang: j.lang, run: j.i + 1, errs: [...new Set(errs)].slice(0, 3) });
    await ctx.close(); done++;
  }
}
await Promise.all(Array.from({ length: CONC }, worker));
await browser.close();
console.log(`${done} chargements (${routes.length} routes × ${LANGS.length} langues × ${RUNS})`);
if (failures.length) { for (const f of failures) console.log(`ECHEC ${f.route} [${f.lang} #${f.run}] — ${f.errs.join(" | ")}`); console.log(`${failures.length} chargement(s) en erreur`); process.exit(1); }
console.log("0 erreur de console ni d'hydratation");
