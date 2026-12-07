// M3 Phase 2 / M1 corrective — préfixes de langue en majuscules ou mixtes, langues inconnues et identifiants invalides.
// Objectifs vérifiés (HTTP réel + dossier .next local) :
//   1. toute URL invalide répond 404 avec « Cache-Control: private, no-cache, no-store » (jamais s-maxage, jamais x-nextjs-cache) ;
//   2. aucune de ces requêtes ne crée le moindre fichier sous .next (aucune entrée ISR, aucun cache inutile) ;
//   3. les langues non prises en charge gardent le 404 attendu ; les URL valides (/fr, /en en minuscules) restent servies en 200.
// Usage : npx next start -p 3300   puis   BASE=http://127.0.0.1:3300 node scripts/verify-m1-casse.mjs   (SANS API_ORIGIN, lecture seule : GET)
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE || "http://127.0.0.1:3300";
const NEXT_DIR = process.env.NEXT_DIR || path.join(process.cwd(), ".next");
const OUT = process.env.OUT || "";
let ok = 0, ko = 0; const rows = [];
const check = (n, c, d = "") => { c ? ok++ : ko++; rows.push({ n, ok: !!c, d }); if (!c) console.log(`ECHEC ${n}${d ? " — " + d : ""}`); };
const files = (d) => { let n = 0; const walk = (x) => { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = path.join(x, e.name); if (e.isDirectory()) walk(p); else n++; } }; walk(d); return n; };
const get = async (p) => { const r = await fetch(BASE + p, { redirect: "manual" }); await r.arrayBuffer(); return r; };

const CASES = ["FR", "Fr", "fR", "EN", "En", "eN", "xx", "de", "fra", "french", "f", "FRENCH"];
const IDS_INVALID = ["0", "00001", "100000", "123456", "-1", "abc", "bouquets", "1.5", "1e3", "%20", "١"];
const IDS_VALID = ["1", "12", "99999", "12345"];
const ROUTES = ["/infos", "/formations", "/connexion", "/compte", "/h/learning"];

const urls = [];
for (const l of CASES) {
  for (const id of [...IDS_INVALID, ...IDS_VALID]) urls.push(`/${l}/formations/${id}`);
  for (const r of ROUTES) urls.push(`/${l}${r}`);
}
for (const l of ["fr", "en"]) for (const id of IDS_INVALID) urls.push(`/${l}/formations/${id}`); // langue valide, id invalide : réécrit par le proxy
for (const l of ["fr", "en"]) urls.push(`/${l}/h/inconnu`, `/${l}/h/Learning`, `/${l}/formations/12/extra`, `/${l}/INFOS`, `/${l}/Formations/12`);

const before = files(NEXT_DIR);
const bad = [];
for (const u of urls) {
  const r = await get(u);
  const cc = r.headers.get("cache-control") || "";
  const xc = r.headers.get("x-nextjs-cache");
  const good = r.status === 404 && /no-store/.test(cc) && !/s-maxage/.test(cc) && !xc;
  if (!good) bad.push(`${u} → ${r.status} cc="${cc}" x-nextjs-cache=${xc}`);
}
const after = files(NEXT_DIR);
check(`${urls.length} URL invalides : toutes en 404, no-store, sans s-maxage ni x-nextjs-cache`, bad.length === 0, bad.slice(0, 5).join(" | "));
check("aucun fichier créé sous .next par ces requêtes (aucune entrée ISR, aucun cache)", after === before, `${before} → ${after}`);

// URL valides : toujours servies ; seules /fr|/en en minuscules ; ISR attendu pour /formations/:id (une entrée par couple langue/id, borné par le registre)
for (const l of ["fr", "en"]) {
  for (const r of ["/infos", "/formations", "/connexion", "/compte", "/h/learning"]) { const x = await get(`/${l}${r}`); check(`/${l}${r} : 200`, x.status === 200, String(x.status)); }
  for (const id of IDS_VALID) { const x = await get(`/${l}/formations/${id}`); check(`/${l}/formations/${id} : 200 ISR`, x.status === 200 && /s-maxage=3600/.test(x.headers.get("cache-control") || ""), `${x.status} ${x.headers.get("cache-control")}`); }
}
// Redirections pilotes sans préfixe (proxy) toujours actives
const rd = await get("/infos"); check("/infos sans préfixe : 307 vers /fr ou /en", rd.status === 307 && /\/(fr|en)\/infos$/.test(rd.headers.get("location") || ""), `${rd.status} ${rd.headers.get("location")}`);
const rd2 = await get("/formations/12"); check("/formations/12 sans préfixe : 307", rd2.status === 307, String(rd2.status));
// Routes historiques en /formations/:x sans préfixe non interceptées (non-collision)
for (const p of ["/formations/bouquets", "/formations/inscription", "/formations/-1"]) { const x = await get(p); check(`${p} : jamais redirigée ni réécrite`, x.status !== 307 && x.status !== 308, String(x.status)); }

console.log(`\n${ok} OK, ${ko} en échec (${urls.length} URL invalides testées)`);
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ ok, ko, urls: urls.length, before, after, rows }, null, 1));
process.exit(ko ? 1 : 0);
