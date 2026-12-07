// M3 Phase 2 / M1 — routes privées SANS session, avant/après : même sonde navigateur sur deux serveurs (REF-D = avant, M1 = après) + comparaison
// au relevé de la Phase 1 (docs/m3/data/private-routes-no-session-2026-12-04.json). Lecture seule : navigation GET uniquement, aucune session, aucune écriture.
// Usage : BASE=<serveur> OUT=<fichier.json> node scripts/verify-private-routes.mjs
import fs from "node:fs";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE, OUT = process.env.OUT;
if (!BASE) { console.error("BASE manquante"); process.exit(2); }
const ref = JSON.parse(fs.readFileSync(new URL("../docs/m3/data/private-routes-no-session-2026-12-04.json", import.meta.url), "utf8"));
const SAMPLE = { code: "EX-1042", id: "1", slug: "demo", offerId: "1", lessonId: "1" };
const fill = (p) => p.replace(/:(\w+)/g, (_, k) => SAMPLE[k] ?? "1");
const strip = (p) => p.replace(/^\/(fr|en)(?=\/|$)/, "") || "/";
const browser = await chromium.launch(); const rows = []; const writes = [];
for (const r of ref) {
  const ctx = await browser.newContext({ locale: "fr-FR" }); const p = await ctx.newPage();
  p.on("request", (q) => { if (!["GET", "HEAD", "OPTIONS"].includes(q.method())) writes.push(`${q.method()} ${q.url().replace(BASE, "")}`); });
  await p.goto(BASE + fill(r.r), { waitUntil: "load" }).catch(() => {}); await p.waitForTimeout(1800);
  const url = new URL(p.url()); const text = (await p.evaluate(() => document.body?.innerText || "")).replace(/\s+/g, " ").trim();
  rows.push({ route: r.r, finalPath: strip(url.pathname) + url.search, prev: /Aperçu de conception/.test(text), login: /Se connecter/.test(text), len: text.length, snip: text.slice(0, 100) });
  await ctx.close();
}
await browser.close();
const refMap = new Map(ref.map((x) => [x.r, x]));
let diffRef = 0; for (const x of rows) { const r = refMap.get(x.route); if (x.finalPath.split("?")[0] !== r.url) { diffRef++; console.log(`ÉCART vs relevé Phase 1 : ${x.route} → ${x.finalPath} (relevé : ${r.url})`); } }
console.log(`${rows.length} routes privées observées ; écarts de destination finale vs relevé Phase 1 : ${diffRef} ; requêtes non-GET : ${writes.length}${writes.length ? " " + writes.join(", ") : ""}`);
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ base: BASE, rows, nonGetRequests: writes }, null, 1));
process.exit(writes.length ? 1 : 0);
