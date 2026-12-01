// Vérifie les rewrites /api/v1 et /uploads de Next.js contre le faux backend (voir mock-backend.mjs).
// Prérequis : `API_ORIGIN=http://127.0.0.1:4100 npm run build && API_ORIGIN=http://127.0.0.1:4100 next start -p 3100`
import crypto from "node:crypto";
import { startMock } from "./mock-backend.mjs";

const BASE = process.env.BASE || "http://127.0.0.1:3100";
const mock = process.env.NO_MOCK ? null : await startMock(4100);
let ok = 0, ko = 0;
const check = (name, cond, detail = "") => { cond ? ok++ : ko++; console.log(`${cond ? "OK  " : "ECHEC"} ${name}${detail ? " — " + detail : ""}`); };
const J = async (r) => { try { return await r.json(); } catch { return null; } };

// 1. login : Set-Cookie préservé tel quel (HttpOnly, Secure, SameSite=None, Path) + second cookie
let r = await fetch(`${BASE}/api/v1/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: "x", password: "y" }) });
const sc = r.headers.getSetCookie();
check("login : 200", r.status === 200);
check("login : 2 Set-Cookie conservés", sc.length === 2, JSON.stringify(sc.map((c) => c.split(";")[0])));
const rc = sc.find((c) => c.startsWith("refresh_token="));
check("login : attributs du cookie refresh intacts", !!rc && /HttpOnly/i.test(rc) && /Secure/i.test(rc) && /SameSite=None/i.test(rc) && /Path=\/api\/v1\/auth/.test(rc) && /Max-Age=2592000/.test(rc), rc);
check("login : corps JSON (access_token + refresh_token)", (await J(r))?.refresh_token === "MOCK-REFRESH");

// 2. refresh : cookie transmis au backend (le navigateur le renverrait pour ce Path) ; sans cookie ni corps -> 401 conservé
r = await fetch(`${BASE}/api/v1/auth/refresh`, { method: "POST", headers: { cookie: "refresh_token=MOCK-REFRESH", "content-type": "application/json" }, body: JSON.stringify({ refresh_token: null }) });
let j = await J(r); check("refresh par cookie seul (rechargement de page)", r.status === 200 && j?.via === "cookie");
r = await fetch(`${BASE}/api/v1/auth/refresh`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ refresh_token: null }) });
check("refresh sans cookie ni corps -> 401 conservé", r.status === 401 && (await J(r))?.detail?.includes("Session expirée"));
r = await fetch(`${BASE}/api/v1/auth/refresh`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ refresh_token: "FROM-BODY" }) });
j = await J(r); check("refresh par le corps (jeton en mémoire d'onglet)", r.status === 200 && j?.via === "body");

// 3. logout : suppression du cookie
r = await fetch(`${BASE}/api/v1/auth/logout`, { method: "POST" });
check("logout : cookie supprimé (Max-Age=0, même Path)", /Max-Age=0/.test(r.headers.getSetCookie()[0] || "") && /Path=\/api\/v1\/auth/.test(r.headers.getSetCookie()[0] || ""));

// 4. en-têtes applicatifs et query string
r = await fetch(`${BASE}/api/v1/echo?a=1&a=2&q=caf%C3%A9`, { headers: { authorization: "Bearer T", "x-admin-confirm": "tok" } });
j = await J(r);
check("query string répétée/encodée intacte", j?.query === "?a=1&a=2&q=caf%C3%A9", j?.query);
check("Authorization et X-Admin-Confirm transmis", j?.auth === "Bearer T" && j?.adminConfirm === "tok");
for (const m of ["PUT", "PATCH", "DELETE"]) { r = await fetch(`${BASE}/api/v1/echo`, { method: m, body: m === "DELETE" ? undefined : "{}" }); check(`méthode ${m}`, (await J(r))?.method === m); }

// 5. codes d'erreur conservés (4xx, 428 confirmation admin, 5xx)
for (const c of [400, 401, 403, 404, 422, 428, 429, 500, 502, 503]) { r = await fetch(`${BASE}/api/v1/status/${c}`); check(`statut ${c} conservé`, r.status === c && (await J(r))?.detail === `mock ${c}`); }

// 6. uploads multipart et gros corps (comparaison SHA-256)
async function upload(bytes) {
  const buf = crypto.randomBytes(bytes); const fd = new FormData(); fd.append("file", new Blob([buf]), "doc.bin"); fd.append("kind", "kyc");
  const t0 = Date.now(); const rr = await fetch(`${BASE}/api/v1/upload`, { method: "POST", body: fd }); const jj = await J(rr);
  return { status: rr.status, jj, ms: Date.now() - t0, ct: jj?.contentType, bytes };
}
for (const mb of [0.05, 1, 5, 12, 30]) {
  const u = await upload(Math.round(mb * 1024 * 1024));
  check(`multipart ${mb} Mo transmis`, u.status === 200 && /^multipart\/form-data; boundary=/.test(u.ct || "") && u.jj.bytes > u.bytes, `statut ${u.status}, reçu ${u.jj?.bytes ?? "?"} o, ${u.ms} ms`);
}
{ const big = crypto.randomBytes(12 * 1024 * 1024); r = await fetch(`${BASE}/api/v1/upload`, { method: "POST", body: big, headers: { "content-type": "application/octet-stream" } }); j = await J(r);
  check("corps brut 12 Mo : octets et SHA-256 identiques", r.status === 200 && j?.bytes === big.length && j?.sha256 === crypto.createHash("sha256").update(big).digest("hex")); }

// 7. /uploads, /api/geo, en-têtes de sécurité
r = await fetch(`${BASE}/uploads/hello.txt`); check("/uploads relayé", r.status === 200 && (await r.text()) === "fichier servi");
r = await fetch(`${BASE}/api/geo`, { headers: { "x-vercel-ip-country": "zm" } }); j = await J(r);
check("/api/geo : pays lu dans l'en-tête Vercel", j?.country === "ZM" && /private/.test(r.headers.get("cache-control") || ""));
r = await fetch(`${BASE}/api/geo`); check("/api/geo : sans en-tête -> null", (await J(r))?.country === null);
r = await fetch(`${BASE}/`);
const H = (k) => r.headers.get(k);
check("en-têtes de sécurité identiques à vercel.json", H("x-content-type-options") === "nosniff" && H("x-frame-options") === "DENY" && H("referrer-policy") === "strict-origin-when-cross-origin" && /max-age=31536000/.test(H("strict-transport-security") || "") && H("cross-origin-opener-policy") === "same-origin-allow-popups" && /camera=\(self\)/.test(H("permissions-policy") || ""));
check("x-powered-by absent", H("x-powered-by") === null);

console.log(`\n${ok} OK, ${ko} ECHEC`);
mock?.close(); process.exit(ko ? 1 : 0);
