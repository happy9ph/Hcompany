// M3 Phase 2 / M1 — vérifications HTTP de la mission (sans navigateur, sans backend, GET uniquement + 1 POST /api/v1 neutre).
// Usage : npm run build && npx next start -p 3300   puis   BASE=http://127.0.0.1:3300 node scripts/verify-m1.mjs
// Lancer SANS API_ORIGIN. Les compteurs de cache lisent le dossier .next local (variable NEXT_DIR, défaut ./.next).
// Les jetons utilisés sont SYNTHÉTIQUES (aucun jeton réel).
import fs from "node:fs";
import path from "node:path";
import { H_SLUGS } from "../src/lib/migrated-routes.js";

const BASE = process.env.BASE || "http://127.0.0.1:3300";
const NEXT_DIR = process.env.NEXT_DIR || path.join(process.cwd(), ".next");
const OUT = process.env.OUT || ""; // fichier JSON de résultats bruts (optionnel)
let ok = 0, ko = 0; const rows = [];
const check = (name, cond, detail = "") => { cond ? ok++ : ko++; rows.push({ name, ok: !!cond, detail }); if (!cond) console.log(`ECHEC ${name}${detail ? " — " + detail : ""}`); };
const get = (p, headers = {}, method = "GET") => fetch(BASE + p, { redirect: "manual", headers, method });
const lang = (h) => (h.match(/<html[^>]*\blang="([^"]*)"/) || [])[1];
const count = (dir) => { let n = 0; const w = (d) => { if (!fs.existsSync(d)) return; for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? w(p) : n++; } }; w(dir); return n; };
const SERVER_APP = path.join(NEXT_DIR, "server/app"), CACHE = path.join(NEXT_DIR, "cache"), ROUTE_CACHE = path.join(NEXT_DIR, "server/route-cache");
// Les pages ISR générées à la demande sont stockées dans .next/server/route-cache/APP_PAGE/<empreinte>/$/<lang>/…
const isrDir = (l, sub) => { const base = path.join(ROUTE_CACHE, "APP_PAGE"); if (!fs.existsSync(base)) return path.join(base, "none"); const hit = fs.readdirSync(base).map((h) => path.join(base, h, "$", l, sub)).find((d) => fs.existsSync(d)); return hit || path.join(base, "none"); };
const countAll = (sub) => { const base = path.join(ROUTE_CACHE, "APP_PAGE"); return fs.existsSync(base) ? fs.readdirSync(base).reduce((a, h) => a + count(path.join(base, h, "$", sub)), 0) : 0; };
const snapshot = () => ({ serverApp: count(SERVER_APP), cache: count(CACHE), routeCache: count(ROUTE_CACHE), isrFr: countAll("fr/formations"), isrEn: countAll("en/formations"), hFr: count(path.join(SERVER_APP, "fr/h")) });

// --- A. Redirections des 6 familles pilotes (URL sans préfixe) ---
const NUDE = ["/infos", "/formations", "/formations/1", "/formations/99999", "/h/learning", "/connexion", "/compte"];
for (const p of NUDE) for (const [name, headers, l] of [["sans signal", {}, "fr"], ["Accept-Language en", { "accept-language": "en-US,en;q=0.9" }, "en"], ["cookie en + AL fr", { cookie: "hc_lang=en", "accept-language": "fr" }, "en"], ["cookie fr + AL en", { cookie: "hc_lang=fr", "accept-language": "en" }, "fr"]]) {
  const r = await get(p, headers); const loc = r.headers.get("location") || "";
  check(`307 ${p} (${name}) → /${l}${p}`, r.status === 307 && loc.replace(BASE, "") === `/${l}${p}`, `${r.status} ${loc}`);
  check(`redirection ${p} (${name}) : private, no-store + Vary + aucun Set-Cookie`, r.headers.get("cache-control") === "private, no-store" && /Cookie/i.test(r.headers.get("vary") || "") && /Accept-Language/i.test(r.headers.get("vary") || "") && r.headers.getSetCookie().length === 0, `${r.headers.get("cache-control")} | ${r.headers.get("vary")}`);
}
// intégrité des jetons (synthétiques) sur HTTP réel : critère = paires nom/valeur décodées identiques (ordre et répétitions inclus)
const normalised = new Set();
for (const base of ["/connexion", "/compte", "/formations/7", "/h/money", "/infos"]) for (const q of ["?token=a%2Bb%2F%3D&state=x&x=1&x=2", "?t=a+b&u=%20&u=%2B", "?code=AbC-1_2.3~4&redirect=%2Fapp%3Fa%3D1%26b%3D2", "?a=%E2%82%AC&b=%c3%a9&c=%25", "?empty=&=novalue&flag", "?t=" + "A".repeat(900)]) {
  const r = await get(base + q, { "accept-language": "en" }); const loc = r.headers.get("location") || "";
  const sent = q.slice(1), got = loc.includes("?") ? loc.slice(loc.indexOf("?") + 1) : "";
  const pairs = (x) => JSON.stringify([...new URLSearchParams(x).entries()]);
  check(`jeton intact (paires nom/valeur décodées, ordre, répétitions) ${base}${q.slice(0, 30)}`, r.status === 307 && pairs(got) === pairs(sent) && loc.replace(BASE, "").startsWith(`/en${base}?`), `${r.status} ${loc.slice(0, 90)}`);
  if (got !== sent) normalised.add(`${sent.slice(0, 40)}  →  ${got.slice(0, 40)}`);
}
rows.push({ name: "normalisation de la requête par Next (avant le proxy)", ok: true, detail: JSON.stringify([...normalised]) });
console.log("Requêtes ré-écrites par Next avant le proxy (sémantiquement identiques) :", normalised.size);
// paramètres invalides : non redirigés, servis par la route historique
for (const p of ["/formations/-1", "/formations/-5", "/formations/0", "/formations/100000", "/formations/00001", "/formations/bouquets", "/formations/inscription", "/formations/mon-bouquet", "/h/inconnu", "/h/demo"]) {
  const r = await get(p); check(`non redirigée (paramètre invalide / hors pilote) ${p}`, r.status === 200 && !r.headers.get("location"), `${r.status} ${r.headers.get("location") || ""}`);
}
// --- B. Exclusions : jamais de redirection de langue ---
for (const p of ["/api/geo", "/oauth-callback", "/oauth-callback?code=SYNTH-1&state=s", "/qr/EX-1", "/qr/abc?x=1", "/favicon.ico", "/robots.txt", "/sitemap.xml", "/uploads/x.png", "/_next/static/none.js", "/api/v1/x"]) {
  const r = await get(p, { "accept-language": "en" }); const loc = r.headers.get("location") || "";
  check(`exclusion ${p} : aucune redirection de langue`, !/^(https?:\/\/[^/]+)?\/(fr|en)(\/|$)/.test(loc) && r.headers.get("cache-control") !== "private, no-store" || [200, 404, 500].includes(r.status) && !loc, `${r.status} ${loc}`);
}
// --- C. SSG : 36 pages pré-générées ---
const SSG = [];
for (const l of ["fr", "en"]) { for (const p of ["/infos", "/formations", "/connexion", "/compte"]) SSG.push(`/${l}${p}`); for (const s of H_SLUGS) SSG.push(`/${l}/h/${s}`); }
check("décompte SSG attendu : 36 URL", SSG.length === 36, String(SSG.length));
for (const p of SSG) {
  const r = await get(p, { "accept-language": p.startsWith("/fr") ? "en" : "fr" }); const html = await r.text();
  const cc = r.headers.get("cache-control") || "";
  check(`SSG ${p} : 200, <html lang> = préfixe (navigateur de langue opposée)`, r.status === 200 && lang(html) === p.slice(1, 3), `${r.status} ${lang(html)}`);
  check(`SSG ${p} : s-maxage=31536000, HIT, aucun Set-Cookie`, /s-maxage=31536000/.test(cc) && r.headers.get("x-nextjs-cache") === "HIT" && r.headers.getSetCookie().length === 0, `${cc} | ${r.headers.get("x-nextjs-cache")}`);
  check(`SSG ${p} : noindex, sans variable serveur`, /name="robots" content="noindex, nofollow"/.test(html) && !/API_ORIGIN/.test(html));
}
// --- D. ISR /formations/:id : N-6d (MISS puis HIT, 0 pré-générée) ---
const snap0 = snapshot();
check("N-6d : 0 page /formations/:id pré-générée au build (aucun fichier /formations/<id> dans .next/server/app avant la 1re requête ISR)", !fs.existsSync(path.join(SERVER_APP, "fr/formations")) && !fs.existsSync(path.join(SERVER_APP, "en/formations")) || count(path.join(SERVER_APP, "fr/formations")) === 0, JSON.stringify(snap0));
const isr = [];
for (const l of ["fr", "en"]) for (const id of ["1", "2", "99999"]) {
  const p = `/${l}/formations/${id}`;
  const r1 = await get(p); const h1 = await r1.text(); const r2 = await get(p); const h2 = await r2.text();
  const c1 = r1.headers.get("x-nextjs-cache"), c2 = r2.headers.get("x-nextjs-cache"), cc2 = r2.headers.get("cache-control") || "";
  isr.push({ p, first: c1, second: c2, cc: cc2 });
  check(`ISR ${p} : 200, <html lang>=${l}`, r1.status === 200 && lang(h1) === l && r2.status === 200, `${r1.status}`);
  check(`ISR ${p} : 1re requête ≠ HIT puis HIT (génération à la demande)`, c1 !== "HIT" && c2 === "HIT", `${c1} → ${c2}`);
  check(`ISR ${p} : Cache-Control borné s-maxage=3600, aucun Set-Cookie`, /s-maxage=3600\b/.test(cc2) && r1.headers.getSetCookie().length === 0 && r2.headers.getSetCookie().length === 0, cc2);
}
// --- E. 404 temporaires et valeurs invalides (liste §8.1) ---
for (const p of ["/fr", "/en", "/fr/app/money", "/en/app/factures", "/fr/restaurant", "/en/money", "/fr/oauth-callback", "/fr/qr/EX-1", "/xx/infos", "/de/formations", "/fr/h/inconnu", "/en/h/demo", "/fr/formations/0", "/fr/formations/-1", "/en/formations/-3", "/fr/formations/100000", "/fr/formations/00001", "/fr/formations/bouquets", "/fr/formations/abc"]) {
  const r = await get(p); const html = await r.text(); check(`404 temporaire ${p}`, r.status === 404, String(r.status));
  check(`404 ${p} : page 404 affichée, noindex`, /404/.test(html) && /noindex/.test(html), "");
}
// --- F. « / » et routes historiques inchangés (C-03) ---
{ const r = await get("/", { "accept-language": "en" }); const h = await r.text();
  check("« / » : 200 sans redirection serveur ; lot 2 : RootGate de Vite (redirection côté client), plus la page technique M1", r.status === 200 && !r.headers.get("location") && !/fondation/i.test(h), `${r.status}`);
  check("« / » : <html lang> suit Accept-Language (mécanisme historique inchangé)", lang(h) === "en", String(lang(h)));
  const a = await get("/app/money"); check("/app/money : 200 sans redirection (non migré ; /app seule est migrée en M2-A T5)", a.status === 200 && !a.headers.get("location"), String(a.status)); }
// --- G. N-6a : portée de dynamicParams ---
{ const a = await get("/fr/formations/3"); check("N-6a : /fr/formations/3 (id valide non pré-généré) = 200 → dynamicParams=false de /h/[slug] ne se propage pas", a.status === 200, String(a.status));
  const b = await get("/fr/h/learning"), c = await get("/fr/h/inconnu"); check("N-6a : /h/learning 200 et /h/inconnu 404", b.status === 200 && c.status === 404, `${b.status}/${c.status}`);
  const d = await get("/fr/infos"); check("N-6a : /fr/infos toujours 200", d.status === 200); }
// --- H. N-6b : 1 000 ids invalides + 1 000 slugs invalides + 200 langues invalides → 0 entrée de cache créée ---
{
  const before = snapshot();
  const bad = []; const kinds = ["0", "-", "00", "abc", "1e3", "100000", "999999999", "1.5", "%20", "%D9%A3"];
  for (let i = 0; i < 1000; i++) { const k = kinds[i % kinds.length]; bad.push(`/${i % 2 ? "fr" : "en"}/formations/${k === "-" ? "-" + (i + 1) : k === "00" ? "0" + (i + 1) : k === "100000" ? String(100000 + i) : k === "999999999" ? String(900000000 + i) : k === "abc" ? "x" + i : k === "1e3" ? "1e" + (i % 9) : k === "1.5" ? "1." + i : k === "0" ? "0" : k}`); }
  for (let i = 0; i < 1000; i++) bad.push(`/${i % 2 ? "fr" : "en"}/h/slug-inconnu-${i}`);
  for (let i = 0; i < 200; i++) bad.push(`/l${i}/infos`);
  let non404 = 0, cacheHit = 0; const ccs = new Set();
  for (let i = 0; i < bad.length; i += 50) { const rs = await Promise.all(bad.slice(i, i + 50).map((p) => get(p))); for (const r of rs) { if (r.status !== 404) non404++; if (r.headers.get("x-nextjs-cache") === "HIT") cacheHit++; ccs.add(r.headers.get("cache-control") || "(aucun)"); await r.arrayBuffer(); } }
  const after = snapshot();
  check(`N-6b : ${bad.length} URL invalides → toutes 404`, non404 === 0, `${non404} hors 404`);
  check("N-6b : aucune entrée créée dans .next/server/app ni .next/cache", after.serverApp === before.serverApp && after.cache === before.cache && after.routeCache === before.routeCache && after.isrFr === before.isrFr && after.isrEn === before.isrEn && after.hFr === before.hFr, JSON.stringify({ before, after }));
  rows.push({ name: "N-6b détail", ok: true, detail: JSON.stringify({ before, after, cacheControl404: [...ccs] }) });
}
// --- I. N-6c : taille d'une entrée ISR et pire cas disque (.next/server/route-cache) ---
{
  const sizeOf = (x) => { if (!fs.existsSync(x)) return 0; const st = fs.statSync(x); if (st.isFile()) return st.size; return fs.readdirSync(x).reduce((a, n) => a + sizeOf(path.join(x, n)), 0); };
  const base = path.join(ROUTE_CACHE, "APP_PAGE"); const hashes = fs.existsSync(base) ? fs.readdirSync(base) : [];
  const entry = (l, id) => hashes.reduce((a, h) => a + ["html", "rsc", "meta", "segments"].reduce((b, e) => b + sizeOf(path.join(base, h, "$", l, "formations", `${id}.${e}`)), 0), 0);
  const sizes = {}; for (const l of ["fr", "en"]) for (const id of ["1", "2", "99999"]) sizes[`${l}/${id}`] = entry(l, id);
  const vals = Object.values(sizes); const per = vals.reduce((a, b) => a + b, 0) / vals.length; const worst = per * 199998;
  check("N-6c : taille d'une entrée ISR mesurée", per > 0, `${Math.round(per)} octets par (id, langue)`);
  rows.push({ name: "N-6c détail", ok: true, detail: JSON.stringify({ emplacement: ".next/server/route-cache/APP_PAGE/<empreinte>/$/<lang>/formations/<id>.{html,rsc,meta,segments}", octetsParEntree: sizes, moyenne: Math.round(per), pireCasOctets: Math.round(worst), pireCasGo: +(worst / 1e9).toFixed(2) }) });
  console.log(`N-6c : ~${Math.round(per)} octets par entrée (id, langue) ; pire cas 199 998 entrées ≈ ${(worst / 1e9).toFixed(2)} Go`);
}
// --- J. Routes P3 / neutres de (legacy) : private, no-store inchangé ---
for (const p of ["/money/facture/EX-1", "/shopping/mes-commandes/EX-1", "/qr/EX-1", "/oauth-callback"]) {
  const r = await get(p); const cc = r.headers.get("cache-control") || ""; check(`P3/neutre ${p} : 200 et Cache-Control no-store`, r.status === 200 && /no-store/.test(cc) && r.headers.getSetCookie().length === 0, `${r.status} ${cc}`);
}
console.log(`\n${ok} OK, ${ko} en échec`);
if (OUT) fs.writeFileSync(OUT, JSON.stringify({ base: BASE, ok, ko, rows }, null, 1));
process.exit(ko ? 1 : 0);
