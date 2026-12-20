// Vérifie, contre un `next start` en cours, TOUTES les routes du manifeste M2 (HTTP uniquement, aucun backend).
// Usage : npm run build && npx next start -p 3200   puis   BASE=http://127.0.0.1:3200 node scripts/verify-routes.mjs
// Lancer SANS API_ORIGIN : aucun relais vers un backend n'existe, donc aucune opération réelle n'est possible.
import { ROUTES } from "../src/lib/routes-manifest.js";
import { MIGRATED_ROUTES } from "../src/lib/migrated-routes.js";
import fs from "node:fs";
import path from "node:path";
import { REDIRECTS } from "../next.config.mjs";

const BASE = process.env.BASE || "http://127.0.0.1:3200";
let ok = 0, ko = 0;
const check = (name, cond, detail = "") => { cond ? ok++ : ko++; if (!cond) console.log(`ECHEC ${name}${detail ? " — " + detail : ""}`); };
const APP_DIR = path.join(path.dirname(new URL(import.meta.url).pathname), "../src/app");
const GROUPS = { site: "(site)", auth: "(auth)", console: "(console)", app: "app", home: "(home)", port: "(port)" };
// Page reprise de Vite (src/port) : rendu client, donc pas de marqueur data-route ni de garde dans le HTML serveur (vérifiés en navigateur par pcheck).
const isPorted = (r) => { let segs = r.vite.split("/").filter(Boolean).map((x) => x.replace(/^:(\w+)$/, "[$1]")); if (r.layout === "app") segs = segs.slice(1); const f = path.join(APP_DIR, "(legacy)", GROUPS[r.layout] || "", ...segs, "page.jsx"); if (!fs.existsSync(f)) return false; const src = fs.readFileSync(f, "utf8"); return src.includes("@/port/") || src.includes("@/components/h-learning/") || src.includes("@/components/h-services/") || src.includes("@/components/infos/") || src.includes("@/components/partenaires/") || src.includes("@/components/accueil/"); };
const fill = (p) => p.replace(/:(\w+)/g, "exemple");
const get = (p, init = {}) => fetch(BASE + p, { redirect: "manual", ...init });
// M3-P2-M1 : /infos, /formations, /connexion, /compte sont migrées (redirigées par le proxy vers /{lang}…). Pour elles,
// on contrôle le 307 puis on lit la page préfixée : tous les contrôles suivants s'appliquent donc à la page réellement servie.
// M2-A : dérivé du registre (routes migrées sans paramètre : 4 pilotes M1 + /interpretation, puis les routes des lots suivants) — plus de liste en dur.
const PILOT_FIXED = new Set(MIGRATED_ROUTES.map((r) => r.pattern).filter((p) => !p.includes(":")));
const getFollow = async (p, init = {}) => {
  if (!PILOT_FIXED.has(p)) return get(p, init);
  const first = await get(p, init); const loc = first.headers.get("location") || "";
  check(`pilote ${p} : 307 vers /{lang}${p}`, first.status === 307 && /^\/?(https?:\/\/[^/]+)?\/(fr|en)\//.test(loc.replace(BASE, "")) && loc.endsWith(p), `${first.status} ${loc}`);
  return get(loc.replace(BASE, ""), init);
};

for (const r of ROUTES) {
  if (r.kind === "page" || r.kind === "temporary") {
    const res = await getFollow(fill(r.next)); const html = await res.text();
    check(`200 ${r.vite}`, res.status === 200, String(res.status));
    if (r.kind === "page" && !isPorted(r)) check(`marqueur de page ${r.vite}`, html.includes(`data-route="${r.vite}"`));
    if (r.kind === "page" && !isPorted(r) && r.access !== "public") check(`garde d'accès (aucun contenu) ${r.vite}`, html.includes(`data-access-gate="${r.access}"`));
    if (r.kind === "page" && !isPorted(r) && r.access === "public") check(`pas de garde sur page publique ${r.vite}`, !html.includes("data-access-gate"));
    check(`noindex ${r.vite}`, /name="robots" content="noindex, nofollow"/.test(html));
    check(`lang=fr par défaut (ni cookie ni Accept-Language) ${r.vite}`, /<html lang="fr"/.test(html));
    check(`pas de Set-Cookie ${r.vite}`, res.headers.getSetCookie().length === 0);
    check(`en-têtes de sécurité ${r.vite}`, res.headers.get("x-frame-options") === "DENY" && res.headers.get("x-content-type-options") === "nosniff" && !res.headers.get("x-powered-by"));
    check(`aucune variable serveur dans le HTML ${r.vite}`, !/API_ORIGIN/.test(html));
  }
}
for (const d of REDIRECTS) {
  const sample = fill(d.source);
  const res = await get(sample);
  const loc = res.headers.get("location") || "";
  const expected = d.destination.replace(/:(\w+)/g, "exemple");
  check(`redirection ${d.source} → ${d.destination}`, res.status === 307 && loc === expected, `${res.status} ${loc}`);
}
// 404 : routes inconnues, y compris proches de routes réelles
for (const p of ["/route-inexistante", "/shopping/inconnu/x/y", "/app/inconnu", "/admin/sous-page", "/m1-check/x"]) {
  const res = await get(p); const html = await res.text();
  check(`404 ${p}`, res.status === 404 && /404/.test(html) && /Page introuvable/.test(html), String(res.status));
}
// erreur applicative : error.jsx
{ const res = await get("/m2-check/crash"); const html = await res.text();
  check("erreur applicative : statut 500", res.status === 500, String(res.status));
  check("erreur applicative : le message interne n'est pas exposé", !html.includes("erreur volontaire pour tester")); }
// pas de backend : /api/v1 ne doit rien relayer (API_ORIGIN absent)
{ const res = await get("/api/v1/auth/login", { method: "POST" }); check("aucun relais /api/v1 sans API_ORIGIN", res.status === 404, String(res.status)); }
// Langue du serveur (M3 étape 3) : cookie hc_lang > Accept-Language > fr ; aucun cookie créé ; sur toutes les routes
const htmlLang = (h) => (h.match(/<html[^>]*\blang="([^"]*)"/) || [])[1];
const LANG_CASES = [
  ["cookie en", { cookie: "hc_lang=en" }, "en"],
  ["cookie fr + Accept-Language en", { cookie: "hc_lang=fr", "accept-language": "en-US,en;q=0.9" }, "fr"],
  ["cookie invalide + Accept-Language en", { cookie: "hc_lang=de", "accept-language": "de,en;q=0.5" }, "en"],
  ["Accept-Language en-GB", { "accept-language": "en-GB,en;q=0.9" }, "en"],
  ["Accept-Language fr-FR", { "accept-language": "fr-FR,fr;q=0.9,en;q=0.8" }, "fr"],
  ["Accept-Language non pris en charge", { "accept-language": "de-DE,es;q=0.8" }, "fr"],
  ["Accept-Language *", { "accept-language": "*" }, "fr"],
];
for (const r of ROUTES.filter((x) => x.kind === "page" || x.kind === "temporary")) {
  for (const [name, headers, expected] of LANG_CASES) {
    const res = await getFollow(fill(r.next), { headers }); const html = await res.text();
    check(`<html lang=${expected}> (${name}) ${r.vite}`, htmlLang(html) === expected, String(htmlLang(html)));
    check(`aucun Set-Cookie (${name}) ${r.vite}`, res.headers.getSetCookie().length === 0);
  }
}
for (const [name, headers, expected] of LANG_CASES) { const res = await get("/route-inexistante", { headers }); check(`404 : <html lang=${expected}> (${name})`, htmlLang(await res.text()) === expected); }
console.log(`\n${ok} vérifications OK, ${ko} en échec`);
process.exit(ko ? 1 : 0);
