// Vérifie, contre un `next start` en cours, TOUTES les routes du manifeste M2 (HTTP uniquement, aucun backend).
// Usage : npm run build && npx next start -p 3200   puis   BASE=http://127.0.0.1:3200 node scripts/verify-routes.mjs
// Lancer SANS API_ORIGIN : aucun relais vers un backend n'existe, donc aucune opération réelle n'est possible.
import { ROUTES } from "../src/lib/routes-manifest.js";
import { REDIRECTS } from "../next.config.mjs";

const BASE = process.env.BASE || "http://127.0.0.1:3200";
let ok = 0, ko = 0;
const check = (name, cond, detail = "") => { cond ? ok++ : ko++; if (!cond) console.log(`ECHEC ${name}${detail ? " — " + detail : ""}`); };
const fill = (p) => p.replace(/:(\w+)/g, "exemple");
const get = (p, init = {}) => fetch(BASE + p, { redirect: "manual", ...init });

for (const r of ROUTES) {
  if (r.kind === "page" || r.kind === "temporary") {
    const res = await get(fill(r.next)); const html = await res.text();
    check(`200 ${r.vite}`, res.status === 200, String(res.status));
    if (r.kind === "page") check(`marqueur placeholder ${r.vite}`, html.includes(`data-route-placeholder="${r.vite}"`));
    if (r.kind === "page" && r.access !== "public") check(`garde d'accès (aucun contenu) ${r.vite}`, html.includes(`data-access-gate="${r.access}"`));
    if (r.kind === "page" && r.access === "public") check(`pas de garde sur page publique ${r.vite}`, !html.includes("data-access-gate"));
    check(`noindex ${r.vite}`, /name="robots" content="noindex, nofollow"/.test(html));
    check(`lang=fr ${r.vite}`, /<html lang="fr"/.test(html));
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
console.log(`\n${ok} vérifications OK, ${ko} en échec`);
process.exit(ko ? 1 : 0);
