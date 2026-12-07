// M3 Phase 2 / M1 — vérifications navigateur des 6 familles pilotes sous /fr et /en (lecture seule : navigation, clics sur liens et bascule de langue).
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
import { matchMigrated } from "../src/lib/migrated-routes.js";
const BASE = process.env.BASE || "http://127.0.0.1:3300";
const URLS = ["/infos", "/h/learning", "/formations", "/formations/1", "/connexion", "/compte"];
const TOL = [/tile\.openstreetmap\.org/];
const browser = await chromium.launch(); let ok = 0, ko = 0;
const check = (n, c, d = "") => { c ? ok++ : ko++; console.log(`${c ? "OK    " : "ECHEC "}${n}${d ? " — " + d : ""}`); };
const WATCH = () => { window.__s = []; let l = ""; const f = () => { try { const k = (document.documentElement?.lang || "") + "|" + (document.body?.innerText || "").slice(0, 4000); if (k !== l) { l = k; window.__s.push({ lang: document.documentElement?.lang || "", t: k.slice(k.indexOf("|") + 1).toLowerCase() }); } } catch {} requestAnimationFrame(f); }; requestAnimationFrame(f); };
async function load(path, { locale = "en-US", cookies = [] } = {}) {
  const ctx = await browser.newContext({ locale }); if (cookies.length) await ctx.addCookies(cookies.map(([name, value]) => ({ name, value, url: BASE })));
  await ctx.addInitScript(WATCH); const p = await ctx.newPage(); const errs = [], bad = [];
  p.on("console", (m) => { if (m.type() === "error" && !TOL.some((r) => r.test(m.text()))) errs.push(m.text().slice(0, 160)); });
  p.on("pageerror", (e) => errs.push("PAGEERROR " + e.message.slice(0, 160)));
  p.on("response", (r) => { if (r.status() >= 400 && !TOL.some((x) => x.test(r.url()))) bad.push(r.status() + " " + r.url().replace(BASE, "")); });
  await p.goto(BASE + path, { waitUntil: "load" }); await p.waitForTimeout(1800); return { ctx, p, errs, bad };
}
// 1) Hydratation + <html lang> + texte : 6 routes × 2 langues × 3 chargements, avec un navigateur de la langue OPPOSÉE (l'URL doit gagner)
for (const l of ["fr", "en"]) for (const u of URLS) {
  let errs = [], bad = [], langs = new Set(), last = "", all = "";
  for (let i = 0; i < 3; i++) { const r = await load(`/${l}${u}`, { locale: l === "fr" ? "en-US" : "fr-FR" }); errs.push(...r.errs); bad.push(...r.bad); const s = await r.p.evaluate(() => window.__s); s.forEach((x) => x.lang && langs.add(x.lang)); last = s[s.length - 1].t; all += s.map((x) => x.t).join("\n"); await r.ctx.close(); }
  check(`/${l}${u} : 0 erreur console/hydratation (3 chargements)`, errs.length === 0, [...new Set(errs)].join(" | "));
  check(`/${l}${u} : aucune réponse ≥ 400`, bad.length === 0, [...new Set(bad)].join(" | "));
  check(`/${l}${u} : <html lang> toujours "${l}" (vu ${[...langs].join("/")}), navigateur en langue opposée`, langs.size === 1 && langs.has(l));
  const WRONG = l === "fr" ? /sign in|skip to main content/ : /se connecter|aller au contenu principal/;
  check(`/${l}${u} : aucun marqueur de l'autre langue à aucune image (anti-flash)`, !WRONG.test(all), (all.match(WRONG) || [""])[0]);
  if (u === "/infos") check(`/${l}${u} : texte attendu (${l === "fr" ? "Se connecter" : "Sign in"})`, last.includes(l === "fr" ? "se connecter" : "sign in"));
}
// 2) Navigation interne préfixée + bascule de langue SANS cookie, en consentement « essentiel seulement »
{
  const r = await load("/fr/infos", { locale: "fr-FR", cookies: [["hc_consent", "essential"]] });
  const hrefs = await r.p.$$eval("a[href]", (as) => as.map((a) => a.getAttribute("href")));
  const unprefixedPilot = hrefs.filter((h) => h.startsWith("/") && !h.startsWith("//") && matchMigrated(h.split(/[?#]/)[0]));
  check("/fr/infos : aucun lien vers une route migrée valide sans préfixe /fr/", unprefixedPilot.length === 0, unprefixedPilot.join(" "));
  check("/fr/infos : au moins un lien préfixé /fr/ vers une route migrée", hrefs.some((h) => /^\/fr\/(formations|connexion|compte|h\/)/.test(h)), hrefs.filter((h) => h.startsWith("/fr/")).slice(0, 3).join(" "));
  const link = await r.p.$('a[href="/fr/formations"]');
  if (link) { await link.click(); await r.p.waitForURL("**/fr/formations", { timeout: 8000 }).catch(() => {}); }
  check("navigation interne /fr/infos → lien « formations » → /fr/formations", new URL(r.p.url()).pathname === "/fr/formations", r.p.url());
  const before = new URL(r.p.url()).pathname;
  await r.p.getByRole("button", { name: "English" }).first().click();
  await r.p.waitForURL("**/en/formations", { timeout: 8000 }).catch(() => {});
  check(`bascule de langue ${before} → /en/formations (consentement « essentiel seulement », sans cookie)`, new URL(r.p.url()).pathname === "/en/formations", r.p.url());
  await r.p.waitForTimeout(1200);
  const ck = (await r.ctx.cookies()).map((c) => c.name).sort();
  check("aucun cookie de langue créé (seul hc_consent présent)", ck.length === 1 && ck[0] === "hc_consent", ck.join(","));
  check("page EN après bascule : <html lang=en>", (await r.p.evaluate(() => document.documentElement.lang)) === "en");
  await r.ctx.close();
}
// 3) Flux historique (non migré) inchangés (aucune redirection de langue)
for (const u of ["/restaurant", "/oauth-callback", "/qr/ABC123", "/app/money", "/money"] /* M2-A T5 : /app et /dashboard sont désormais migrées ; échantillons non migrés équivalents */) {
  const res = await fetch(BASE + u, { redirect: "manual" }); check(`historique (non migré) ${u} : pas de redirection de langue`, res.status === 200, String(res.status));
}
await browser.close(); console.log(`\n${ok} OK, ${ko} en échec`); process.exit(ko ? 1 : 0);
