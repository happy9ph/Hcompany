// Lot 1 (+ lot 2) — vérification navigateur de bout en bout contre le backend CENTRAL Render, relayé par Next (même origine).
// Décision du propriétaire du 20 déc. 2026 : aucun backend local ; base Render = données fictives ; aucun paiement réel ;
// aucun envoi de message non contrôlé.
//
// Usage : HC_API_LIVE=1 API_ORIGIN=https://hcompany-backend-cp9u.onrender.com npx next build
//         HC_API_LIVE=1 API_ORIGIN=https://hcompany-backend-cp9u.onrender.com npx next start -p 3200 -H localhost
//         BASE=http://localhost:3200 QA_EMAIL=… QA_PASSWORD=… [PART=…] [OUT=f.json] node scripts/verify-lot1-render.mjs
// QA_EMAIL : compte de test créé par /auth/register (aucun e-mail envoyé à l'inscription), sur un domaine réservé (example.com).
//
// Garde-fous (le script s'arrête avant toute action s'ils ne sont pas remplis) :
//  - BASE est une adresse locale (le site Next de test), le backend est joint UNIQUEMENT par le relais /api/v1 de Next ;
//  - /money/corridors répond simulated=true (fournisseur H-Money simulé, pawaPay non branché) ;
//  - aucune requête d'écriture H-Money (POST/PUT/PATCH/DELETE sous /api/v1/money) : le script échoue s'il en voit une ;
//  - OTP : demandé seulement pour une adresse SANS compte (le backend ne crée alors aucun code et n'envoie rien) ;
//    le code n'est jamais demandé pour QA_EMAIL ;
//  - Google : la redirection vers accounts.google.com est interceptée (aucune connexion Google réelle).
import fs from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
let pw; try { pw = req("playwright"); } catch { pw = req("playwright-core"); }
const { chromium } = pw;

const BASE = process.env.BASE; const EMAIL = process.env.QA_EMAIL; const PASS = process.env.QA_PASSWORD;
if (!BASE || !EMAIL || !PASS) { console.error("BASE, QA_EMAIL et QA_PASSWORD sont requis"); process.exit(2); }
if (!["localhost", "127.0.0.1"].includes(new URL(BASE).hostname)) { console.error("BASE doit être le site Next local de test"); process.exit(3); }
const PARTS = (process.env.PART || "guard,login,persist,cookie,renew,otp,google,logout,pages,money").split(",");
const results = []; let fails = 0;
const check = (name, ok, detail = "") => { results.push({ name, ok: !!ok, detail }); if (!ok) fails++; console.log(`${ok ? "OK  " : "ÉCHEC"} ${name}${detail ? " — " + detail : ""}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const WRITE = /^(POST|PUT|PATCH|DELETE)$/;

// --- Garde : fournisseur H-Money simulé ------------------------------------------------------------------------------
const cor = await fetch(`${BASE}/api/v1/money/corridors`).then((r) => r.json());
check("garde : Render relayé par Next répond simulated=true (aucun paiement réel possible)", cor.simulated === true, `simulated=${cor.simulated}`);
if (cor.simulated !== true) { console.error("Fournisseur NON simulé : arrêt immédiat."); process.exit(4); }

const browser = await chromium.launch();
const moneyWrites = [];
async function newCtx() {
  const ctx = await browser.newContext({ locale: "fr-FR" });
  await ctx.addCookies([{ name: "hc_consent", value: "essential", url: BASE }]);
  const page = await ctx.newPage();
  const log = []; const errors = []; const external = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.origin === new URL(BASE).origin && u.pathname.startsWith("/api/v1/money") && WRITE.test(r.method())) moneyWrites.push(`${r.method()} ${u.pathname}`);
    if (u.origin !== new URL(BASE).origin && /^https?:/.test(u.protocol)) external.push(u.origin);
  });
  page.on("response", (r) => { const u = new URL(r.url()); if (u.origin === new URL(BASE).origin && u.pathname.startsWith("/api/v1/")) log.push({ path: u.pathname + u.search, status: r.status(), method: r.request().method(), auth: !!r.request().headers().authorization }); });
  page.on("pageerror", (e) => errors.push(String(e)));
  return { ctx, page, log, errors, external };
}
async function settle(page) { await page.waitForLoadState("networkidle", { timeout: 25000 }).catch(() => {}); await sleep(400); }
async function uiLogin(page, from = "/fr/connexion") {
  if (from) await page.goto(BASE + from);
  await page.waitForSelector('input[type="email"]', { timeout: 25000 });
  if (!(await page.locator('input[type="password"]').count())) await page.getByRole("button", { name: /préférez un mot de passe/i }).first().click();
  await page.waitForSelector('input[type="password"]', { timeout: 10000 });
  const form = page.locator('form:has(input[type="password"])');
  await form.locator('input[type="email"]').fill(EMAIL);
  await form.locator('input[type="password"]').fill(PASS);
  await form.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !/connexion$/.test(u.pathname), { timeout: 25000 }).catch(() => {});
  await settle(page);
}

// 1. Connexion par mot de passe, persistance, cookie --------------------------------------------------------------------
let shared = null;
if (PARTS.some((p) => ["login", "persist", "cookie", "renew"].includes(p))) {
  shared = await newCtx();
  const { page, log } = shared;
  await page.goto(BASE + "/money/agent");
  await page.waitForURL(/\/connexion$/, { timeout: 25000 }).catch(() => {});
  check("page privée sans session → page de connexion", /\/connexion$/.test(new URL(page.url()).pathname), page.url());
  await uiLogin(page, null);
  const login = log.find((x) => x.path === "/api/v1/auth/login");
  check("connexion UI : /auth/login 200 via le relais Next (même origine)", login?.status === 200, JSON.stringify(login));
  await page.waitForURL((u) => u.pathname === "/money/agent", { timeout: 25000 }).catch(() => {});
  check("connexion UI → retour sur la page demandée (/money/agent)", new URL(page.url()).pathname === "/money/agent", page.url());
  await settle(page);
  const me = log.filter((x) => x.path === "/api/v1/money/agent/me").pop();
  check("session restaurée après rechargement complet (agent/me envoyé avec jeton ; compte client → 403 métier, jamais 401)", me?.auth && me.status === 403, JSON.stringify(me));
}
if (PARTS.includes("persist") && shared) {
  const { page, log } = shared;
  let n0 = log.length;
  await page.goto(BASE + "/fr/compte"); await settle(page);
  const r1 = log.slice(n0).filter((x) => x.path === "/api/v1/auth/refresh");
  check("chargement complet /fr/compte : session restaurée par un seul /auth/refresh 200", r1.length === 1 && r1[0].status === 200, JSON.stringify(r1));
  const shown = await page.getByText(EMAIL).count();
  check("/fr/compte affiche le compte connecté", shown > 0);
  n0 = log.length;
  await page.reload(); await settle(page);
  check("F5 sur /fr/compte : session toujours restaurée", log.slice(n0).some((x) => x.path === "/api/v1/auth/refresh" && x.status === 200));
}
if (PARTS.includes("cookie") && shared) {
  const { ctx, page } = shared;
  const rt = (await ctx.cookies(BASE + "/api/v1/auth/refresh")).find((c) => c.name === "refresh_token");
  check("cookie refresh_token : httpOnly, Secure, Path=/api/v1/auth, hôte du site Next (first-party)", rt && rt.httpOnly && rt.secure && rt.path === "/api/v1/auth" && rt.domain === new URL(BASE).hostname, JSON.stringify(rt && { ...rt, value: "…" }));
  const visible = await page.evaluate(() => ({ cookie: document.cookie, ls: Object.keys(localStorage), ss: Object.keys(sessionStorage) }));
  check("aucun jeton lisible par JavaScript (document.cookie, localStorage, sessionStorage)", !/refresh_token|access_token|eyJ/.test(visible.cookie) && !visible.ls.some((k) => /token/i.test(k)) && !visible.ss.some((k) => /token/i.test(k)), JSON.stringify(visible));
  check("le cookie n'est pas envoyé hors de /api/v1/auth", !(await ctx.cookies(BASE + "/")).find((c) => c.name === "refresh_token"));
}
// 2. Renouvellement : le jeton d'accès (15 min sur Render) ne peut pas être raccourci sans toucher à la configuration.
//    On simule donc son expiration côté navigateur : la 1re réponse de /money/transfers est remplacée par un 401 ;
//    le client doit appeler le VRAI /auth/refresh de Render puis rejouer l'appel (réel).
if (PARTS.includes("renew") && shared) {
  const { page, log } = shared;
  let once = true;
  await page.route("**/api/v1/money/transfers*", (route) => {
    if (once) { once = false; return route.fulfill({ status: 401, contentType: "application/json", body: JSON.stringify({ detail: "Jeton expiré (simulé)" }) }); }
    return route.continue();
  });
  const n0 = log.length;
  await page.goto(BASE + "/money/agent"); await settle(page); // chargement complet : jeton neuf par /auth/refresh
  await page.goto(BASE + "/app/money"); await settle(page);
  await sleep(1500);
  const seq = log.slice(n0).map((x) => `${x.path.split("?")[0]}:${x.status}`);
  const i401 = seq.findIndex((s) => s === "/api/v1/money/transfers:401");
  const iRef = seq.findIndex((s, i) => i > i401 && s === "/api/v1/auth/refresh:200");
  const iOk = seq.findIndex((s, i) => i > iRef && s === "/api/v1/money/transfers:200");
  check("jeton expiré : 401 → /auth/refresh 200 (Render) → rejeu 200, sans déconnexion", i401 >= 0 && iRef > i401 && iOk > iRef, seq.filter((s) => /transfers|refresh/.test(s)).join(" "));
  await page.unroute("**/api/v1/money/transfers*");
}

// 3. OTP : correctif lot 1 (l'envoi n'est plus interrompu par le rechargement /fr/connexion → /verifier) ---------------
if (PARTS.includes("otp")) {
  const { ctx, page, log } = await newCtx();
  const ghost = `aucun-compte-${Date.now()}@example.com`; // adresse SANS compte : aucun code créé, aucun e-mail envoyé
  await page.goto(BASE + "/fr/connexion");
  await page.waitForSelector('input[type="email"]', { timeout: 25000 });
  const form = page.locator('form:has(input[type="email"])').first();
  await form.locator('input[type="email"]').fill(ghost);
  await form.locator('button[type="submit"]').click();
  await page.waitForURL((u) => u.pathname === "/verifier", { timeout: 25000 }).catch(() => {});
  await settle(page);
  const reqs = log.filter((x) => x.path === "/api/v1/auth/otp/request");
  check("OTP : /fr/connexion → /verifier, demande de code envoyée UNE fois depuis /verifier (202)", new URL(page.url()).pathname === "/verifier" && reqs.length === 1 && reqs[0].status === 202, `${page.url()} ${JSON.stringify(reqs)}`);
  check("OTP : l'écran confirme l'envoi (réponse neutre du backend)", (await page.getByRole("status").count()) > 0);
  const st = await page.evaluate(() => history.state?.usr || null);
  check("OTP : drapeau sendOtp retiré de l'entrée d'historique", st && st.email === ghost && st.sendOtp === false, JSON.stringify(st));
  const n0 = log.length;
  await page.reload(); await settle(page);
  check("OTP : une actualisation de /verifier ne renvoie pas de code", !log.slice(n0).some((x) => x.path === "/api/v1/auth/otp/request"));
  const inputs = page.locator('input[inputmode="numeric"]');
  await inputs.first().click();
  await page.keyboard.type("000000", { delay: 60 }); // saisie réelle, chiffre par chiffre (envoi automatique au 6e)
  await page.waitForResponse((r) => r.url().includes("/api/v1/auth/otp/verify"), { timeout: 25000 }).catch(() => {});
  await settle(page);
  const ver = log.filter((x) => x.path === "/api/v1/auth/otp/verify").pop();
  check("OTP : code erroné → 400 du backend, message affiché, aucune session", ver?.status === 400 && (await page.getByText(/invalide|expiré/i).count()) > 0, JSON.stringify(ver));
  await ctx.close();
}

// 4. Google OAuth : URL fournie par Render, redirection interceptée -------------------------------------------------------
if (PARTS.includes("google")) {
  const { ctx, page, log } = await newCtx();
  let googleUrl = null;
  await ctx.route("https://accounts.google.com/**", (route) => { googleUrl = route.request().url(); return route.fulfill({ status: 200, contentType: "text/html", body: "<p>interception du test</p>" }); });
  await page.goto(BASE + "/fr/connexion"); await settle(page);
  await page.getByRole("button", { name: /Google/i }).first().click();
  await page.waitForURL(/accounts\.google\.com/, { timeout: 25000 }).catch(() => {});
  const g = log.find((x) => x.path === "/api/v1/auth/google/login");
  check("Google : /auth/google/login 200 via le relais, puis redirection vers accounts.google.com", g?.status === 200 && !!googleUrl, `${JSON.stringify(g)} ${googleUrl ? "redirigé" : "non redirigé"}`);
  const ru = googleUrl ? new URL(googleUrl).searchParams.get("redirect_uri") : null;
  check("Google : redirect_uri = callback du backend central (pas localhost)", ru === "https://hcompany-backend-cp9u.onrender.com/api/v1/auth/google/callback", ru);
  await ctx.close();
}

// 5. Déconnexion -----------------------------------------------------------------------------------------------------------
if (PARTS.includes("logout")) {
  const { ctx, page, log } = await newCtx();
  await uiLogin(page);
  await page.goto(BASE + "/app/money"); await settle(page);
  await page.getByRole("button", { name: /Se déconnecter/ }).first().click({ timeout: 25000 });
  await page.waitForURL((u) => /\/app$/.test(u.pathname), { timeout: 25000 }).catch(() => {});
  const lo = log.find((x) => x.path === "/api/v1/auth/logout");
  check("déconnexion : /auth/logout 200 et retour sur /app", lo?.status === 200 && /\/app$/.test(new URL(page.url()).pathname), `${lo?.status} ${page.url()}`);
  check("déconnexion : cookie refresh_token effacé", !(await ctx.cookies(BASE + "/api/v1/auth/refresh")).find((c) => c.name === "refresh_token"));
  const n0 = log.length;
  await page.goto(BASE + "/money/agent");
  await page.waitForURL(/\/connexion$/, { timeout: 25000 }).catch(() => {});
  check("après déconnexion : page privée → connexion (refresh 401)", /\/connexion$/.test(page.url()) && log.slice(n0).some((x) => x.path === "/api/v1/auth/refresh" && x.status === 401), page.url());
  await ctx.close();
}

// 6. Lot 2 : les 4 pages raccordées ----------------------------------------------------------------------------------------
if (PARTS.includes("pages")) {
  // a) sans session
  { const { ctx, page, errors } = await newCtx();
    for (const p of ["/dashboard", "/settings"]) {
      await page.goto(BASE + p); await settle(page);
      const html = await page.content();
      check(`${p} sans session : plus d'aperçu de conception (page réelle Vite)`, !/Aperçu de conception/.test(html), new URL(page.url()).pathname);
    }
    await page.goto(BASE + "/nouveau-mot-de-passe"); await settle(page);
    check("/nouveau-mot-de-passe sans session : renvoi vers /mot-de-passe-oublie (comportement Vite), pas d'aperçu", new URL(page.url()).pathname === "/mot-de-passe-oublie" && !/Aperçu de conception/.test(await page.content()), new URL(page.url()).pathname);
    await page.goto(BASE + "/oauth-callback"); await settle(page);
    check("/oauth-callback sans jeton : page réelle, aucun aperçu", !/Aperçu de conception/.test(await page.content()), new URL(page.url()).pathname);
    check("pages raccordées : aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
    await ctx.close(); }
  // b) /oauth-callback avec de vrais jetons (obtenus ici par /auth/login, comme les renverrait le callback Google)
  { const { ctx, page, log } = await newCtx();
    const r = await fetch(`${BASE}/api/v1/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email: EMAIL, password: PASS }) });
    const d = await r.json();
    await page.goto(`${BASE}/oauth-callback#access_token=${d.access_token}&refresh_token=${d.refresh_token}&new_account=0`);
    await page.waitForURL((u) => u.pathname !== "/oauth-callback", { timeout: 25000 }).catch(() => {});
    await settle(page);
    const oc = log.find((x) => x.path === "/api/v1/auth/oauth/complete");
    check("/oauth-callback : jetons du fragment → /auth/oauth/complete 200, puis sortie de la page", oc?.status === 200 && new URL(page.url()).pathname !== "/oauth-callback", `${JSON.stringify(oc)} → ${page.url()}`);
    check("/oauth-callback : jetons retirés de l'URL", !/access_token|refresh_token/.test(page.url()), page.url());
    check("/oauth-callback : cookie de session posé (first-party)", !!(await ctx.cookies(BASE + "/api/v1/auth/refresh")).find((c) => c.name === "refresh_token"));
    // c) avec session : /settings et /dashboard réels
    let n0 = log.length;
    await page.goto(BASE + "/settings"); await settle(page);
    check("/settings connecté : page réelle (session restaurée, aucun aperçu)", log.slice(n0).some((x) => x.path === "/api/v1/auth/refresh" && x.status === 200) && !/Aperçu de conception/.test(await page.content()), new URL(page.url()).pathname);
    n0 = log.length;
    await page.goto(BASE + "/fr/settings"); await settle(page);
    check("/fr/settings connecté : même page réelle", !/Aperçu de conception/.test(await page.content()) && log.slice(n0).some((x) => x.path === "/api/v1/auth/refresh" && x.status === 200), new URL(page.url()).pathname);
    await page.goto(BASE + "/nouveau-mot-de-passe"); await settle(page);
    check("/nouveau-mot-de-passe connecté : formulaire réel affiché (non soumis : le mot de passe de test n'est pas changé)", new URL(page.url()).pathname === "/nouveau-mot-de-passe" && (await page.locator('input[type="password"]').count()) > 0, new URL(page.url()).pathname);
    n0 = log.length;
    await page.goto(BASE + "/dashboard"); await settle(page);
    const calls = log.slice(n0).map((x) => `${x.method} ${x.path.split("?")[0]}:${x.status}`);
    check("/dashboard connecté (compte client) : page réelle, appels partenaire avec jeton", !/Aperçu de conception/.test(await page.content()) && log.slice(n0).some((x) => x.path.startsWith("/api/v1/partners/") && x.auth), calls.join(" "));
    await ctx.close(); }
}

// 7. H-Money en simulation : lecture seule -----------------------------------------------------------------------------------
if (PARTS.includes("money")) {
  const { ctx, page, log, errors } = await newCtx();
  await uiLogin(page);
  for (const p of ["/app/money", "/app/factures", "/money"]) {
    const n0 = log.length;
    await page.goto(BASE + p); await settle(page);
    const bad = log.slice(n0).filter((x) => x.path.startsWith("/api/v1/money") && x.status >= 400 && x.status !== 403);
    check(`H-Money ${p} : données chargées via Render, aucune erreur`, log.slice(n0).some((x) => x.path.startsWith("/api/v1/money") && x.status === 200) && bad.length === 0, log.slice(n0).filter((x) => x.path.startsWith("/api/v1/money")).map((x) => `${x.path.split("?")[0]}:${x.status}`).join(" "));
  }
  check("H-Money : aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

check("aucune opération d'écriture H-Money envoyée pendant les tests", moneyWrites.length === 0, moneyWrites.join(", "));
if (shared) await shared.ctx.close();
await browser.close();
console.log(`\n${results.length - fails}/${results.length} OK, ${fails} échec(s)`);
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ base: BASE, at: new Date().toISOString(), results }, null, 2));
process.exit(fails ? 1 : 0);
