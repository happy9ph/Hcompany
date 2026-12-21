// Auth Next / H-Money — vérification navigateur de bout en bout contre un backend LOCAL en mode SIMULÉ.
// Usage : BASE=http://127.0.0.1:3000 [OUT=f.json] [BACKEND_LOG=…] [PART=guard,protect,login,persist,cookie,errors,refused,request,invoice,send,banner,otp,register,root,google,oauth,reset,partner,settings,logout,expiry]
//         [CHROME=/usr/bin/google-chrome] node scripts/verify-auth-next.mjs
// Prérequis : `next build` + `next start` avec HC_API_LIVE=1 et API_ORIGIN=http://127.0.0.1:8000 (backend main, SQLite,
// MONEY_PROVIDER=simulated) ; comptes de test alice@example.com et bob@example.com (vérifiés), carol@example.com (NON vérifié),
// (fixture : is_verified=0 forcé dans la base de test), mot de passe TEST_PASSWORD (par défaut « Test-pass-123 »). Comptes et données FICTIFS, jamais de production.
// Garde-fou : le script refuse de continuer si l'API répond `simulated !== true` ou si BASE n'est pas une adresse locale.
import fs from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
let pw; try { pw = req("playwright"); } catch { pw = req("playwright-core"); }
const { chromium } = pw;

const BASE = process.env.BASE; if (!BASE) { console.error("BASE manquante"); process.exit(2); }
const PASS = process.env.TEST_PASSWORD || "Test-pass-123";
const PARTS = (process.env.PART || "guard,protect,login,persist,cookie,errors,refused,request,invoice,send,banner,otp,register,root,google,oauth,reset,partner,settings,logout,expiry").split(",");
// Lot 1 : codes OTP lus dans le journal du backend de test (aucun SMTP : le backend écrit « e-mail simulé à … : … est : 123456 »).
const BACKEND_LOG = process.env.BACKEND_LOG || "/tmp/hmrun/backend.log";
const results = []; let fails = 0;
const check = (name, ok, detail = "") => { results.push({ name, ok: !!ok, detail }); if (!ok) fails++; console.log(`${ok ? "OK  " : "ÉCHEC"} ${name}${detail ? " — " + detail : ""}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- Garde-fous : environnement local et fournisseur simulé, AVANT tout appel d'écriture -------------------------------
if (!["127.0.0.1", "localhost"].includes(new URL(BASE).hostname)) { console.error("BASE doit être locale"); process.exit(3); }
const cor = await fetch(`${BASE}/api/v1/money/corridors`).then((r) => r.json());
check("garde : l'API relayée par Next répond simulated=true", cor.simulated === true, `simulated=${cor.simulated}`);
if (cor.simulated !== true) { console.error("Fournisseur NON simulé : arrêt immédiat, aucune opération lancée."); process.exit(4); }

// Appels API directs (pour préparer des données : demande, facture) — toujours via Next, même origine.
// Le backend limite /auth/login à 10 appels par minute et par adresse (protection anti force brute, conservée telle quelle) :
// on espace les connexions du script (au plus 8 par fenêtre glissante de 60 s) au lieu de contourner la limite.
const logins = [];
async function throttle() {
  for (;;) { const now = Date.now(); while (logins.length && now - logins[0] > 61000) logins.shift(); if (logins.length < 8) break; await sleep(61000 - (now - logins[0]) + 200); }
  logins.push(Date.now());
}
async function apiLogin(email, password = PASS) {
  await throttle();
  const r = await fetch(`${BASE}/api/v1/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
  if (r.status === 429) { console.log("… limite de connexions du backend (10/min) atteinte : attente 61 s"); await sleep(61000); return apiLogin(email, password); }
  if (!r.ok) throw new Error(`login ${email} ${r.status}`); return (await r.json()).access_token;
}
const apiCall = (tok, path, method = "GET", body) => fetch(`${BASE}${path}`, { method, headers: { "content-type": "application/json", Authorization: `Bearer ${tok}` }, body: body ? JSON.stringify(body) : undefined })
  .then(async (r) => ({ status: r.status, body: await r.json().catch(() => null) }));

const browser = await chromium.launch({ executablePath: process.env.CHROME || "/usr/bin/google-chrome" });
async function newCtx() {
  const ctx = await browser.newContext({ locale: "fr-FR" });
  await ctx.addCookies([{ name: "hc_consent", value: "essential", url: BASE }]); // le bandeau cookies ne masque pas les boutons
  const page = await ctx.newPage();
  const log = []; const errors = [];
  page.on("response", (r) => { const u = new URL(r.url()); if (u.pathname.startsWith("/api/v1/")) log.push({ path: u.pathname + u.search, status: r.status(), method: r.request().method(), auth: !!r.request().headers().authorization }); });
  page.on("request", (r) => { const u = new URL(r.url()); if (u.origin !== new URL(BASE).origin && !u.protocol.startsWith("data")) log.push({ external: u.href }); });
  page.on("pageerror", (e) => errors.push(String(e)));
  return { ctx, page, log, errors };
}
// Depuis la refonte de /connexion (2026-12-21), la page ne propose plus que Google et le code par e-mail :
// la connexion par l'interface passe donc par le code OTP (lu dans le journal du backend simulé).
// Le backend limite /auth/otp/request à 6 appels par minute et par adresse : on en lance au plus 5 par fenêtre de 61 s.
const logSize = () => { try { return fs.statSync(BACKEND_LOG).size; } catch { return 0; } };
const otpSends = [];
async function otpThrottle() {
  for (;;) { const now = Date.now(); while (otpSends.length && now - otpSends[0] > 61000) otpSends.shift(); if (otpSends.length < 5) break; await sleep(61000 - (now - otpSends[0]) + 200); }
  otpSends.push(Date.now());
}
async function uiLogin(page, email, from = "/fr/connexion") {
  if (from) await page.goto(BASE + from);
  await page.waitForSelector('input[type="email"]', { timeout: 20000 });
  await otpThrottle();
  const off = logSize();
  const form = page.locator('form:has(input[type="email"])').first();
  await form.locator('input[type="email"]').fill(email);
  await form.locator('button[type="submit"]').click();
  await page.waitForURL((u) => u.pathname === "/verifier", { timeout: 20000 }).catch(() => {});
  const got = await otpFor(email, off);
  if (got) await typeCode(page, got.code);
  await page.waitForURL((u) => !/(connexion|verifier)$/.test(u.pathname), { timeout: 20000 }).catch(() => {});
  await settle(page);
}
async function settle(page) { await page.waitForLoadState("networkidle", { timeout: 20000 }).catch(() => {}); await sleep(300); }
const authed = (log, from = 0) => log.slice(from).filter((x) => x.path && x.auth);

// 1. Routes privées sans session -------------------------------------------------------------------------------------
if (PARTS.includes("protect")) {
  for (const p of ["/money/facture/INV-INEXISTANT", "/money/demande/HM-INEXISTANT", "/money/agent"]) {
    const { ctx, page, log } = await newCtx();
    await page.goto(BASE + p);
    await page.waitForURL(/\/(fr|en)\/connexion$/, { timeout: 20000 }).catch(() => {});
    await settle(page);
    const url = new URL(page.url());
    const st = await page.evaluate(() => history.state?.usr || null);
    check(`privé ${p} sans session → page de connexion`, /\/(fr|en)\/connexion$/.test(url.pathname), url.pathname);
    check(`privé ${p} : redirectTo conservé hors de l'URL`, st?.redirectTo === p && !url.search, JSON.stringify(st));
    check(`privé ${p} : aucune donnée H-Money demandée sans session`, !log.some((x) => x.path?.startsWith("/api/v1/money/") && !/corridors|quote|change/.test(x.path)), JSON.stringify(log.map((x) => x.path)));
    await ctx.close();
  }
}

// 2. Connexion par l'interface, retour à la page demandée, persistance entre layouts et rechargements -----------------
let shared = null;
if (PARTS.includes("login") || PARTS.includes("persist") || PARTS.includes("cookie")) {
  shared = await newCtx();
  const { page, log } = shared;
  await page.goto(BASE + "/money/agent");
  await page.waitForURL(/\/connexion$/, { timeout: 20000 });
  await uiLogin(page, "alice@example.com", null);
  await page.waitForURL((u) => u.pathname === "/money/agent", { timeout: 20000 }).catch(() => {});
  check("connexion UI → retour sur la page privée demandée (/money/agent)", new URL(page.url()).pathname === "/money/agent", page.url());
  await page.waitForResponse((r) => r.url().includes("/api/v1/money/agent/me"), { timeout: 20000 }).catch(() => {});
  const me = log.filter((x) => x.path === "/api/v1/money/agent/me").pop();
  check("après le rechargement complet, la session est restaurée (agent/me envoyé avec jeton, jamais 401 ; Alice n'est pas agent → 403 métier)", me?.auth && me.status === 403, JSON.stringify(me));
}
if (PARTS.includes("persist") && shared) {
  const { page, log } = shared;
  // /money/agent (layout port) → /app (layout app) → /app/money → /money : navigations côté client entre layouts.
  let n0 = log.length;
  await page.goto(BASE + "/app/money"); // chargement complet (le layout /app est sous un autre segment)
  await page.waitForResponse((r) => r.url().endsWith("/api/v1/money/transfers"), { timeout: 20000 }).catch(() => {});
  const refreshes1 = log.slice(n0).filter((x) => x.path === "/api/v1/auth/refresh");
  check("rechargement complet /app/money : un seul /auth/refresh (200)", refreshes1.length === 1 && refreshes1[0].status === 200, JSON.stringify(refreshes1));
  check("/app/money : historique chargé avec le jeton (transfers 200)", log.slice(n0).some((x) => x.path === "/api/v1/money/transfers" && x.status === 200 && x.auth));
  n0 = log.length;
  await page.click('a[href="/app/factures"]').catch(() => page.evaluate(() => { const a = [...document.querySelectorAll("a")].find((x) => x.getAttribute("href") === "/app/factures"); a?.click(); }));
  await page.waitForURL((u) => u.pathname === "/app/factures", { timeout: 20000 }).catch(() => {});
  await page.waitForResponse((r) => r.url().endsWith("/api/v1/money/invoices"), { timeout: 20000 }).catch(() => {});
  check("navigation client /app/money → /app/factures : aucun nouveau /auth/refresh", !log.slice(n0).some((x) => x.path === "/api/v1/auth/refresh"), JSON.stringify(log.slice(n0).map((x) => x.path)));
  check("/app/factures : factures chargées avec le jeton (200)", log.slice(n0).some((x) => x.path === "/api/v1/money/invoices" && x.status === 200 && x.auth));
  n0 = log.length;
  await page.reload();
  await page.waitForResponse((r) => r.url().endsWith("/api/v1/money/invoices"), { timeout: 20000 }).catch(() => {});
  check("F5 sur /app/factures : session restaurée par le cookie, données rechargées", log.slice(n0).some((x) => x.path === "/api/v1/auth/refresh" && x.status === 200) && log.slice(n0).some((x) => x.path === "/api/v1/money/invoices" && x.status === 200));
}
if (PARTS.includes("cookie") && shared) {
  const { ctx, page } = shared;
  const cookies = await ctx.cookies(BASE + "/api/v1/auth/refresh");
  const rt = cookies.find((c) => c.name === "refresh_token");
  check("cookie refresh_token : httpOnly, Path=/api/v1/auth, hôte du site (first-party), SameSite=Lax", rt && rt.httpOnly && rt.path === "/api/v1/auth" && rt.domain === new URL(BASE).hostname && rt.sameSite === "Lax", JSON.stringify(rt && { ...rt, value: "…" }));
  const visible = await page.evaluate(() => ({ cookie: document.cookie, ls: Object.keys(localStorage), ss: Object.keys(sessionStorage) }));
  check("aucun jeton lisible par le JavaScript (document.cookie, localStorage, sessionStorage)", !/refresh_token|access_token|eyJ/.test(visible.cookie) && visible.ls.length === 0 && visible.ss.length === 0, JSON.stringify(visible));
  const onOther = (await ctx.cookies(BASE + "/")).find((c) => c.name === "refresh_token");
  check("le cookie n'est pas envoyé hors de /api/v1/auth", !onOther);
}

// 3. Gestion des erreurs API -----------------------------------------------------------------------------------------
if (PARTS.includes("errors")) {
  const { ctx, page } = await newCtx();
  // a) compte non vérifié : 403 du backend affiché proprement au moment de créer une demande de paiement (pas d'argent)
  const carol = await apiLogin("carol@example.com");
  const r = await apiCall(carol, "/api/v1/money/requests", "POST", { payer_country: "ZM", receiver_country: "CD", amount_usd: 5, receive_phone: "0812345678", receive_operator: "airtel" });
  check("compte non vérifié : le backend refuse (403) une demande H-Money", r.status === 403, JSON.stringify(r.body));
  // b) serveur injoignable : le relais est coupé pour /money/quote → message réseau affiché, pas de faux refus
  await page.route("**/api/v1/money/quote?*", (route) => route.abort("connectionrefused"));
  await page.goto(BASE + "/money");
  await page.waitForTimeout(1500);
  const sendBtn = page.getByRole("button", { name: /Envoyer/ }).first();
  await sendBtn.click().catch(() => {});
  await page.locator('input[type="number"]').first().fill("10").catch(() => {});
  await page.waitForTimeout(2000);
  const alert = (await page.locator('[role="alert"]').allTextContents().catch(() => [])).join(" | ");
  if (!/Impossible/.test(alert)) await page.screenshot({ path: "/tmp/hmrun/err-net.png", fullPage: true });
  check("API injoignable : message « Impossible de contacter le serveur » affiché", /Impossible de contacter le serveur/.test(alert || ""), alert);
  await page.unroute("**/api/v1/money/quote?*");
  // c) réponse HTML d'une passerelle : message « momentanément indisponible »
  await page.route("**/api/v1/money/quote?*", (route) => route.fulfill({ status: 502, contentType: "text/html", body: "<html>Bad gateway</html>" }));
  await page.locator('input[type="number"]').first().fill("11").catch(() => {});
  await page.waitForTimeout(1500);
  const alert2 = await page.locator('[role="alert"]').first().textContent({ timeout: 10000 }).catch(() => "");
  check("passerelle en panne (502 HTML) : message « momentanément indisponible »", /momentanément indisponible/.test(alert2 || ""), alert2);
  await ctx.close();
}

// 4. Parcours H-Money en bac à sable --------------------------------------------------------------------------------
async function payFlow(kind) {
  const alice = await apiLogin("alice@example.com");
  let code, path;
  if (kind === "request") {
    const r = await apiCall(alice, "/api/v1/money/requests", "POST", { payer_country: "ZM", receiver_country: "CD", amount_usd: 12, receive_phone: "0812345678", receive_operator: "airtel", note: "Test Auth Next" });
    check("demande créée par Alice (API, 201, awaiting_payer)", r.status === 201 && r.body?.status === "awaiting_payer", `${r.status} ${r.body?.code}`);
    code = r.body?.code; path = `/money/demande/${code}`;
  } else {
    const r = await apiCall(alice, "/api/v1/money/invoices", "POST", { client_name: "Bob Test", client_email: "bob@example.com", client_country: "ZM", receive_country: "CD", receive_phone: "0812345678", receive_operator: "airtel", items: [{ label: "Prestation test", qty: 2, unit_price: 7.5 }], due_days: 7 });
    check("facture créée par Alice (API, 201, open)", r.status === 201 && r.body?.status === "open", `${r.status} ${r.body?.code}`);
    code = r.body?.code; path = `/money/facture/${code}`;
  }
  const { ctx, page, log, errors } = await newCtx();
  await page.goto(BASE + path);
  await page.waitForURL(/\/connexion$/, { timeout: 20000 });
  await uiLogin(page, "bob@example.com", null);
  await page.waitForURL((u) => u.pathname === path, { timeout: 20000 }).catch(() => {});
  check(`${kind} : Bob revient sur ${path} après connexion`, new URL(page.url()).pathname === path, page.url());
  await page.waitForSelector("form >> text=Payer", { timeout: 20000 }).catch(() => {});
  await page.locator('[role="radiogroup"] button, [role="radiogroup"] [role="radio"]').first().click().catch(() => {});
  await page.locator('form input[type="tel"], form input[inputmode="tel"], form input[inputmode="numeric"]').first().fill("0971234567");
  const demo = await page.locator('[role="note"]').first().textContent({ timeout: 5000 }).catch(() => "");
  check(`${kind} : bandeau « Mode démonstration. Aucun argent réel » visible avant de payer`, /Mode démonstration/.test(demo || ""), demo);
  const n0 = log.length;
  await page.locator('form button:has-text("Payer")').last().click();
  const collected = await page.getByText("Collecte confirmée").first().waitFor({ timeout: 20000 }).then(() => true).catch(() => false);
  const payCall = log.slice(n0).find((x) => /\/pay$/.test(x.path || ""));
  check(`${kind} : paiement envoyé avec jeton (${payCall?.path})`, payCall && payCall.status === 200 && payCall.auth, JSON.stringify(payCall));
  check(`${kind} : écran de suivi « Collecte confirmée » (collecte simulée)`, collected);
  const tcode = kind === "request" ? code : (await apiCall(alice, `/api/v1/money/invoices/${code}`)).body?.transfer_code;
  let st = await apiCall(alice, `/api/v1/money/transfers/${tcode}`);
  check(`${kind} : opération en contrôle (under_review, simulated=true) — réglage par défaut review_all`, st.body?.status === "under_review" && st.body?.simulated === true, JSON.stringify({ status: st.body?.status, simulated: st.body?.simulated }));
  // Décision de l'administrateur (compte de dev local) : confirmation par mot de passe puis approbation, avec X-Admin-Confirm.
  const admin = await apiLogin("admin@h-company.africa", "changeme123");
  const conf = await apiCall(admin, "/api/v1/admin-security/confirm", "POST", { password: "changeme123" });
  const rv = await fetch(`${BASE}/api/v1/money/admin/transactions/${tcode}/review`, { method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${admin}`, "X-Admin-Confirm": conf.body?.confirm_token }, body: JSON.stringify({ approve: true, reason: "test local" }) });
  check(`${kind} : approbation administrateur (200)`, rv.status === 200, String(rv.status));
  // Le suivi de Bob interroge le serveur. Le fournisseur simulé verse aussitôt (sim_status vide = succès) ; si le versement
  // restait en attente, le bouton du bac à sable « Simuler : confirmé » le conclurait (il n'existe pas avec un vrai fournisseur).
  const simBtn = page.getByRole("button", { name: /Simuler : confirmé/ });
  if (await simBtn.waitFor({ timeout: 8000 }).then(() => true).catch(() => false)) await simBtn.click();
  const done = await page.getByText("Transfert réussi").first().waitFor({ timeout: 20000 }).then(() => true).catch(() => false);
  st = await apiCall(alice, `/api/v1/money/transfers/${tcode}`);
  check(`${kind} : opération terminée (completed, simulated=true) et « Transfert réussi » affiché`, done && st.body?.status === "completed" && st.body?.simulated === true, JSON.stringify({ status: st.body?.status, simulated: st.body?.simulated, done }));
  check(`${kind} : aucune requête vers un autre hôte que le site`, !log.some((x) => x.external), JSON.stringify(log.filter((x) => x.external)));
  check(`${kind} : aucune erreur JavaScript`, errors.length === 0, errors.join(" | "));
  await ctx.close();
}
// Paiement refusé par l'opérateur (numéro de test …9999) : erreur 402 affichée, la demande reste ouverte.
if (PARTS.includes("refused")) {
  const alice = await apiLogin("alice@example.com");
  const r = await apiCall(alice, "/api/v1/money/requests", "POST", { payer_country: "ZM", receiver_country: "CD", amount_usd: 6, receive_phone: "0812345678", receive_operator: "airtel" });
  const { ctx, page, log } = await newCtx();
  await uiLogin(page, "bob@example.com");
  await page.waitForURL((u) => !/connexion/.test(u.pathname), { timeout: 20000 }).catch(() => {});
  await page.goto(`${BASE}/money/demande/${r.body?.code}`);
  await page.waitForSelector("form >> text=Payer", { timeout: 20000 });
  await page.locator('form input[type="tel"]').first().fill("0971239999");
  await page.locator('form button:has-text("Payer")').last().click();
  const msg = await page.locator('form [role="alert"]').first().textContent({ timeout: 20000 }).catch(() => "");
  const call = log.find((x) => /\/pay$/.test(x.path || ""));
  const after = await apiCall(alice, `/api/v1/money/transfers/${r.body?.code}`);
  check("paiement refusé (…9999) : 402 du backend, message affiché, demande toujours ouverte", call?.status === 402 && /Refusé|refusé/.test(msg || "") && after.body?.status === "awaiting_payer", `${call?.status} « ${msg} » ${after.body?.status}`);
  await ctx.close();
}
if (PARTS.includes("request")) await payFlow("request");
if (PARTS.includes("invoice")) await payFlow("invoice");

// 5. Envoi d'argent par l'interface (Alice, ZM → CD) ----------------------------------------------------------------
if (PARTS.includes("send")) {
  const { ctx, page, log, errors } = await newCtx();
  await uiLogin(page, "alice@example.com");
  await page.waitForURL((u) => !/connexion/.test(u.pathname), { timeout: 20000 }).catch(() => {});
  await page.goto(BASE + "/money");
  await page.getByRole("button", { name: /^Envoyer/ }).first().click();
  const cont = () => page.getByRole("button", { name: /^Continuer$/ }).last().click();
  const phoneInput = () => page.locator("form").last().locator("input").last();
  await page.locator('input[type="number"]').first().fill("20");
  await page.waitForSelector("text=Total à payer", { timeout: 20000 });
  await cont();                                                                      // montant
  await page.locator('[role="radiogroup"] [role="radio"]').first().click();          // mode de réception (bénéficiaire)
  const names = page.locator("form").last().locator("input");
  await names.nth(0).fill("Jean"); await names.nth(1).fill("Mbuyi"); await cont();    // nom du bénéficiaire
  await phoneInput().fill("0812345678"); await cont();                               // téléphone du bénéficiaire
  await page.locator('[role="radiogroup"] [role="radio"]').first().click();          // opérateur de paiement
  await phoneInput().fill("0971235555"); await cont();                               // numéro payeur (…5555 : collecte en attente)
  const me = page.getByRole("heading", { name: "Vos informations" });
  await me.or(page.getByText("Vérifiez votre envoi")).first().waitFor({ timeout: 20000 });
  if (await me.isVisible()) { await page.locator("form").last().locator("input").first().fill("Alice Test"); await cont(); } // première opération seulement
  await page.getByText("Vérifiez votre envoi").waitFor({ timeout: 20000 });
  const n0 = log.length;
  await page.getByRole("button", { name: /Confirmer et payer/ }).click();
  await page.getByText("Bac à sable simulé").first().waitFor({ timeout: 20000 }).catch(() => {});
  const sent = log.slice(n0).find((x) => x.path === "/api/v1/money/transfers" && x.method === "POST");
  const quoted = log.slice(n0).find((x) => x.path === "/api/v1/money/quotes" && x.method === "POST");
  check("envoi : devis confirmé (POST /money/quotes 201) puis opération (POST /money/transfers 201)", quoted?.status === 201 && sent?.status === 201, JSON.stringify({ quoted, sent }));
  // Numéro de paiement de test se terminant par 5555 : le fournisseur simulé laisse la collecte « en attente » (voir provider.py),
  // ce qui affiche le bouton du bac à sable, comme l'invite PIN d'un vrai opérateur.
  const sim = page.getByRole("button", { name: /Simuler : confirmé/ });
  const hasSim = await sim.waitFor({ timeout: 20000 }).then(() => true).catch(() => false);
  check("envoi : collecte en attente, bandeau « Bac à sable simulé — pas un vrai opérateur » et bouton de simulation", hasSim && (await page.getByText("Bac à sable simulé").count()) > 0);
  if (hasSim) await sim.click();
  await page.getByText("Collecte confirmée").first().waitFor({ timeout: 20000 }).catch(() => {});
  const alice = await apiLogin("alice@example.com");
  const mine0 = (await apiCall(alice, "/api/v1/money/transfers")).body || [];
  const t0 = mine0.find((t) => t.kind === "send");
  const admin = await apiLogin("admin@h-company.africa", "changeme123");
  const conf = await apiCall(admin, "/api/v1/admin-security/confirm", "POST", { password: "changeme123" });
  const rv = await fetch(`${BASE}/api/v1/money/admin/transactions/${t0?.code}/review`, { method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${admin}`, "X-Admin-Confirm": conf.body?.confirm_token }, body: JSON.stringify({ approve: true, reason: "test local" }) });
  check(`envoi : ${t0?.code} contrôlé puis approuvé par l'administrateur (${t0?.status} → 200)`, t0?.status === "under_review" && rv.status === 200, `${t0?.status} ${rv.status}`);
  const done = await page.getByText("Transfert réussi").first().waitFor({ timeout: 30000 }).then(() => true).catch(() => false);
  const last = ((await apiCall(alice, "/api/v1/money/transfers")).body || []).find((t) => t.code === t0?.code);
  check(`envoi : opération ${last?.code} terminée en mode simulé (status=${last?.status}) et « Transfert réussi » affiché`, done && last?.simulated === true && last?.status === "completed", JSON.stringify(last && { status: last.status, simulated: last.simulated, done }));
  check("envoi : aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  if (fails) await page.screenshot({ path: "/tmp/hmrun/send-fail.png", fullPage: true }).catch(() => {});
  await ctx.close();
}

// Lot 1 — bannière, OTP (L-1) et inscription ----------------------------------------------------------------------------
async function otpFor(email, from, timeout = 20000) {
  const t0 = Date.now(); const needle = `e-mail simulé à ${email}:`;
  while (Date.now() - t0 < timeout) {
    const txt = fs.readFileSync(BACKEND_LOG, "utf8").slice(from); // la limite d'octets suffit : le journal est en UTF-8 et n'est qu'ajouté
    const lines = txt.split("\n").filter((l) => l.includes(needle));
    const m = lines.length ? lines[lines.length - 1].match(/est : (\d{6})/) : null;
    if (m) return { code: m[1], count: lines.length };
    await sleep(300);
  }
  return null;
}
async function typeCode(page, code) {
  const boxes = page.locator('input[inputmode="numeric"]');
  await boxes.first().waitFor({ timeout: 20000 });
  for (let i = 0; i < 6; i++) await boxes.nth(i).fill(code[i]);
}
const otpReqs = (log, from = 0) => log.slice(from).filter((x) => x.path === "/api/v1/auth/otp/request");

if (PARTS.includes("banner")) {
  const { ctx, page } = await newCtx();
  await page.goto(BASE + "/money"); await settle(page);
  check("mode API : la bannière « Aperçu hors ligne · données fictives » n'est plus affichée", (await page.locator("[data-port-banner]").count()) === 0);
  await ctx.close();
}

if (PARTS.includes("otp")) {
  const { ctx, page, log, errors } = await newCtx();
  const off = logSize();
  await page.goto(BASE + "/fr/connexion");
  await page.waitForSelector('input[type="email"]', { timeout: 20000 });
  const form = page.locator("form:has(input[type=\"email\"])").first();
  await form.locator('input[type="email"]').fill("alice@example.com");
  const n0 = log.length;
  await form.locator('button[type="submit"]').click();
  await page.waitForURL((u) => u.pathname === "/verifier", { timeout: 20000 }).catch(() => {});
  await page.waitForResponse((r) => r.url().endsWith("/api/v1/auth/otp/request"), { timeout: 20000 }).catch(() => {});
  await settle(page);
  check("OTP : /fr/connexion → /verifier (rechargement complet entre layouts racine)", new URL(page.url()).pathname === "/verifier", page.url());
  const r1 = otpReqs(log, n0);
  check("OTP (L-1) : le code est demandé une seule fois, depuis /verifier, et accepté (202)", r1.length === 1 && r1[0].status === 202, JSON.stringify(r1));
  const st = await page.evaluate(() => history.state?.usr || null);
  check("OTP (L-1) : le drapeau sendOtp est retiré de l'entrée d'historique après l'envoi", st && st.sendOtp === false && st.email === "alice@example.com", JSON.stringify(st));
  check("OTP : écran « code envoyé » affiché", await page.getByRole("status").filter({ hasText: /envoy|sent/i }).count() > 0);
  const n1 = log.length;
  await page.reload(); await settle(page);
  check("OTP (L-1) : F5 sur /verifier ne renvoie pas de code", otpReqs(log, n1).length === 0, JSON.stringify(otpReqs(log, n1)));
  const got = await otpFor("alice@example.com", off);
  check("OTP : un seul e-mail de code reçu par le backend pour cette connexion", got?.count === 1, JSON.stringify(got && { count: got.count }));
  if (got) {
    const n2 = log.length;
    await typeCode(page, "000000".slice(0, 5) + (got.code[5] === "9" ? "0" : "9")); // code faux d'abord (6 chiffres, ≠ du bon)
    await page.waitForResponse((r) => r.url().endsWith("/api/v1/auth/otp/verify"), { timeout: 20000 }).catch(() => {});
    await settle(page);
    const bad = log.slice(n2).filter((x) => x.path === "/api/v1/auth/otp/verify");
    check("OTP : un code faux est refusé (400) et reste sur /verifier avec un message", bad[0]?.status === 400 && new URL(page.url()).pathname === "/verifier", JSON.stringify(bad));
    await typeCode(page, got.code);
    await page.waitForURL((u) => u.pathname !== "/verifier", { timeout: 20000 }).catch(() => {});
    await settle(page);
    const ok = log.filter((x) => x.path === "/api/v1/auth/otp/verify").pop();
    check("OTP : le bon code ouvre la session (otp/verify 200) et mène à l'espace de l'utilisateur (/fr/app), sans retour parasite vers /connexion", ok?.status === 200 && /^\/(fr|en)\/app$/.test(new URL(page.url()).pathname), `${ok?.status} → ${page.url()}`);
    const n3 = log.length;
    await page.goto(BASE + "/app/money");
    await page.waitForResponse((r) => r.url().endsWith("/api/v1/money/transfers"), { timeout: 20000 }).catch(() => {});
    check("OTP : session persistée après rechargement (refresh 200, transfers 200 avec jeton)", log.slice(n3).some((x) => x.path === "/api/v1/auth/refresh" && x.status === 200) && log.slice(n3).some((x) => x.path === "/api/v1/money/transfers" && x.status === 200 && x.auth));
  }
  check("OTP : aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

if (PARTS.includes("register")) {
  const { ctx, page, log, errors } = await newCtx();
  const email = `dave.${Date.now()}@example.com`; const off = logSize();
  // Depuis le 2026-12-21 : plus de formulaire d'inscription. /creer-un-compte renvoie vers /connexion, qui crée le compte
  // (register 201, mot de passe aléatoire) puis demande un code « register ».
  await page.goto(BASE + "/fr/creer-un-compte");
  await page.waitForURL((u) => /\/(fr|en)\/connexion$/.test(u.pathname), { timeout: 20000 }).catch(() => {});
  check("inscription : /creer-un-compte renvoie vers /connexion", /\/(fr|en)\/connexion$/.test(new URL(page.url()).pathname), page.url());
  await page.waitForSelector('input[type="email"]', { timeout: 20000 });
  await page.locator('input[type="email"]').fill(email);
  const n0 = log.length;
  await page.locator('form:has(input[type="email"]) button[type="submit"]').click();
  await page.waitForURL((u) => u.pathname === "/verifier", { timeout: 20000 }).catch(() => {});
  await page.waitForResponse((r) => r.url().endsWith("/api/v1/auth/otp/request"), { timeout: 20000 }).catch(() => {});
  await settle(page);
  const reg = log.slice(n0).find((x) => x.path === "/api/v1/auth/register");
  check("inscription : compte créé (register 201) puis /verifier", reg?.status === 201 && new URL(page.url()).pathname === "/verifier", `${reg?.status} ${page.url()}`);
  check("inscription (L-1) : code demandé une seule fois depuis /verifier", otpReqs(log, n0).length === 1, JSON.stringify(otpReqs(log, n0)));
  const got = await otpFor(email, off);
  if (got) {
    await typeCode(page, got.code);
    await page.waitForURL((u) => u.pathname !== "/verifier", { timeout: 20000 }).catch(() => {});
    await settle(page);
    check("inscription : code valide → session ouverte et page de bienvenue", /\/bienvenue$/.test(new URL(page.url()).pathname), page.url());
  } else check("inscription : code reçu par le backend", false);
  check("inscription : aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// Lot 2 — « / », Google OAuth (côté site), mot de passe oublié, espace partenaire, paramètres ------------------------------
async function apiTokens(email, password = PASS) {
  await throttle();
  const r = await fetch(`${BASE}/api/v1/auth/login`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email, password }) });
  return { status: r.status, body: await r.json().catch(() => null) };
}
if (PARTS.includes("root")) {
  const a = await newCtx();
  await a.page.goto(BASE + "/"); await a.page.waitForURL((u) => u.pathname !== "/", { timeout: 20000 }).catch(() => {}); await settle(a.page);
  check("« / » sans session → /app (RootGate de Vite)", /^\/(fr|en)\/app$/.test(new URL(a.page.url()).pathname), a.page.url());
  await a.ctx.close();
}
if (PARTS.includes("google")) {
  const { ctx, page, log } = await newCtx();
  await page.goto(BASE + "/fr/connexion"); await page.waitForSelector('input[type="email"]', { timeout: 20000 });
  const n0 = log.length;
  await page.getByRole("button", { name: /google/i }).first().click();
  await page.waitForResponse((r) => r.url().includes("/api/v1/auth/google/login"), { timeout: 20000 }).catch(() => {});
  await settle(page);
  const g = log.slice(n0).find((x) => x.path === "/api/v1/auth/google/login");
  const txt = await page.evaluate(() => document.body.innerText);
  check("Google : le bouton appelle /auth/google/login en même origine (503 ici : Google non configuré sur le backend de test) et affiche un message, sans quitter le site", g?.status === 503 && new URL(page.url()).origin === new URL(BASE).origin && /Google/i.test(txt), `${g?.status}`);
  await ctx.close();
}
if (PARTS.includes("oauth")) {
  // Le retour de Google (backend /auth/google/callback) redirige vers /oauth-callback#access_token=…&refresh_token=…&new_account=0.
  // Google lui-même ne peut pas être joint ici : les jetons sont émis par le backend de test (connexion de Bob), puis la page est
  // ouverte exactement comme après la redirection du backend.
  const t = await apiTokens("bob@example.com");
  const { ctx, page, log, errors } = await newCtx();
  await page.goto(`${BASE}/oauth-callback#access_token=${t.body.access_token}&refresh_token=${t.body.refresh_token}&new_account=0`);
  await page.waitForURL((u) => u.pathname !== "/oauth-callback", { timeout: 20000 }).catch(() => {});
  await settle(page);
  const c = log.find((x) => x.path === "/api/v1/auth/oauth/complete");
  check("OAuth : /oauth-callback finalise (oauth/complete 200) puis mène à /app", c?.status === 200 && /^\/(fr|en)\/app$/.test(new URL(page.url()).pathname), `${c?.status} → ${page.url()}`);
  const ck = (await ctx.cookies()).find((x) => x.name === "refresh_token");
  check("OAuth : cookie refresh_token posé en même origine (httpOnly, Path=/api/v1/auth)", ck?.httpOnly && ck?.path === "/api/v1/auth", JSON.stringify(ck && { httpOnly: ck.httpOnly, path: ck.path }));
  check("OAuth : les jetons ne restent ni dans l'URL ni dans le stockage", !page.url().includes("access_token") && (await page.evaluate(() => localStorage.length + sessionStorage.length)) === 0);
  const n0 = log.length;
  await page.goto(BASE + "/app/factures");
  await page.waitForResponse((r) => r.url().endsWith("/api/v1/money/invoices"), { timeout: 20000 }).catch(() => {});
  check("OAuth : session restaurée après rechargement (refresh 200, factures 200)", log.slice(n0).some((x) => x.path === "/api/v1/auth/refresh" && x.status === 200) && log.slice(n0).some((x) => x.path === "/api/v1/money/invoices" && x.status === 200));
  await page.goto(`${BASE}/oauth-callback#access_token=faux&refresh_token=faux&new_account=0`); await settle(page);
  check("OAuth : jetons invalides → message « Impossible de finaliser la connexion Google »", /Impossible de finaliser la connexion Google/.test(await page.evaluate(() => document.body.innerText)));
  await page.goto(`${BASE}/oauth-callback`); await settle(page);
  check("OAuth : sans jetons → message « Connexion Google incomplète »", /Connexion Google incomplète/.test(await page.evaluate(() => document.body.innerText)));
  check("OAuth : aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
if (PARTS.includes("reset")) {
  // Compte dédié (créé par l'interface d'inscription dans la partie « register », ou ici par l'API) : mot de passe changé puis vérifié.
  const email = `erin.${Date.now()}@example.com`; const NEWPW = "Nouveau-pass-456";
  await fetch(`${BASE}/api/v1/auth/register`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: "Erin Test", email, password: PASS }) });
  // Pas de code d'inscription ici : le mot de passe oublié fonctionne pour tout compte actif. Le backend limite /auth/otp/request
  // à 6 demandes par minute : si les parties « otp » et « register » viennent de tourner, on attend la fenêtre suivante.
  if (PARTS.includes("otp") || PARTS.includes("register")) { console.log("… limite OTP du backend (6/min) : attente 61 s"); await sleep(61000); }
  let off;
  const { ctx, page, log, errors } = await newCtx();
  off = logSize();
  await page.goto(BASE + "/mot-de-passe-oublie"); await page.waitForSelector('input[type="email"]', { timeout: 20000 });
  await page.locator('input[type="email"]').fill(email); await page.locator('button[type="submit"]').click();
  await page.waitForURL((u) => u.pathname === "/verifier", { timeout: 20000 }).catch(() => {}); await settle(page);
  const got = await otpFor(email, off);
  check("mot de passe oublié : code demandé (purpose reset_password) puis /verifier", !!got && new URL(page.url()).pathname === "/verifier", page.url());
  if (got) {
    await typeCode(page, got.code);
    await page.waitForURL((u) => u.pathname === "/nouveau-mot-de-passe", { timeout: 20000 }).catch(() => {}); await settle(page);
    check("mot de passe oublié : code valide → /nouveau-mot-de-passe (vraie page, plus d'aperçu)", new URL(page.url()).pathname === "/nouveau-mot-de-passe" && !/Aperçu de conception/.test(await page.evaluate(() => document.body.innerText)), page.url());
    const pw = page.locator('input[type="password"]');
    await pw.nth(0).fill(NEWPW); await pw.nth(1).fill(NEWPW);
    const n0 = log.length;
    await page.locator('button[type="submit"]').click();
    await page.waitForResponse((r) => r.url().endsWith("/api/v1/auth/reset-password"), { timeout: 20000 }).catch(() => {});
    const rp = log.slice(n0).find((x) => x.path === "/api/v1/auth/reset-password");
    check("nouveau mot de passe : reset-password 200 avec le jeton de session", rp?.status === 200 && rp.auth, JSON.stringify(rp));
    await page.waitForURL((u) => u.pathname !== "/nouveau-mot-de-passe", { timeout: 8000 }).catch(() => {}); await settle(page);
    check("nouveau mot de passe : retour par « / » vers l'espace de l'utilisateur (/app)", /^\/(fr|en)\/app$/.test(new URL(page.url()).pathname), page.url());
    check("nouveau mot de passe : l'ancien est refusé, le nouveau accepté", (await apiTokens(email, PASS)).status === 401 && (await apiTokens(email, NEWPW)).status === 200);
  }
  await page.goto(BASE + "/nouveau-mot-de-passe?token=FAKE"); // sans session (nouveau contexte plus bas) : renvoi vers mot de passe oublié
  check("mot de passe oublié : aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  await ctx.close();
  const b = await newCtx();
  await b.page.goto(BASE + "/nouveau-mot-de-passe?token=FAKE");
  await b.page.waitForURL((u) => u.pathname !== "/nouveau-mot-de-passe", { timeout: 20000 }).catch(() => {}); await settle(b.page);
  check("/nouveau-mot-de-passe sans session (même avec ?token=) → /mot-de-passe-oublie, aucun jeton d'URL utilisé", new URL(b.page.url()).pathname === "/mot-de-passe-oublie", b.page.url());
  await b.ctx.close();
}
if (PARTS.includes("partner")) {
  // Partenaire créé par le vrai circuit du backend de test (invitation → candidature → agent → admin) : /tmp/fixtures/seed_partner.py.
  const a = await newCtx();
  await a.page.goto(BASE + "/fr/dashboard"); await settle(a.page); await sleep(800);
  const t0 = await a.page.evaluate(() => document.body.innerText);
  // Comportement de Vite conservé tel quel (fichier identique) : sans session, la page reste sur son squelette de chargement
  // (pageStatus n'est mis à jour que pour un utilisateur connecté). Défaut préexistant de Vite, signalé dans le rapport, non corrigé ici.
  check("/dashboard sans session : aucune donnée fictive ni donnée partenaire demandée (comportement Vite : squelette)", !/Aperçu de conception|données fictives|Pat Resto/i.test(t0) && !a.log.some((x) => x.path?.startsWith("/api/v1/partners/me")), t0.slice(0, 120));
  await a.ctx.close();
  const { ctx, page, log, errors } = await newCtx();
  await uiLogin(page, "pat@example.com");
  await page.waitForURL((u) => /\/dashboard$/.test(u.pathname), { timeout: 20000 }).catch(() => {});
  await page.waitForResponse((r) => r.url().includes("/api/v1/partners/me"), { timeout: 20000 }).catch(() => {}); await settle(page);
  check("partenaire : connexion → espace partenaire (/fr/dashboard, rôle partner)", /^\/(fr|en)\/dashboard$/.test(new URL(page.url()).pathname), page.url());
  const me = log.filter((x) => x.path?.startsWith("/api/v1/partners/me")).map((x) => `${x.path} ${x.status}`);
  check("partenaire : données réelles chargées avec le jeton (partners/me… 200)", log.some((x) => x.path === "/api/v1/partners/me" && x.status === 200 && x.auth), me.join(", "));
  const txt = await page.evaluate(() => document.body.innerText);
  check("partenaire : la société du backend est affichée (« Pat Resto (test) »), pas de données fictives", /Pat Resto/.test(txt) && !/Aperçu de conception/.test(txt), txt.slice(0, 160));
  check("partenaire : aucune réponse 5xx de l'API", !log.some((x) => x.status >= 500), log.filter((x) => x.status >= 500).map((x) => x.path).join(", "));
  check("partenaire : aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  await ctx.close();
}
if (PARTS.includes("settings")) {
  const a = await newCtx();
  await a.page.goto(BASE + "/fr/settings"); await settle(a.page); await sleep(800);
  const t0 = await a.page.evaluate(() => document.body.innerText);
  check("/settings sans session : pas de formulaire fictif, invitation à se connecter", !/Aperçu de conception|données fictives/i.test(t0) && /connect/i.test(t0), t0.slice(0, 120));
  await a.ctx.close();
  const { ctx, page, log, errors } = await newCtx();
  await uiLogin(page, "alice@example.com");
  await page.goto(BASE + "/fr/settings"); await settle(page); await sleep(800);
  const txt = await page.evaluate(() => document.body.innerText);
  check("/settings connecté : vraie page (compte d'Alice affiché, appels API authentifiés)", /alice@example\.com|Alice/.test(txt) && log.some((x) => x.auth && x.status === 200), txt.slice(0, 160));
  check("/settings : aucune erreur JavaScript", errors.length === 0, errors.join(" | "));
  await ctx.close();
}

// 6. Déconnexion ------------------------------------------------------------------------------------------------------
if (PARTS.includes("logout")) {
  const { ctx, page, log } = await newCtx();
  await uiLogin(page, "alice@example.com");
  await page.waitForURL((u) => !/connexion/.test(u.pathname), { timeout: 20000 }).catch(() => {});
  await page.goto(BASE + "/app/money");
  await page.getByRole("button", { name: /Se déconnecter/ }).first().click({ timeout: 20000 });
  await page.waitForURL((u) => u.pathname === "/app" || u.pathname.endsWith("/app"), { timeout: 20000 }).catch(() => {});
  const lo = log.find((x) => x.path === "/api/v1/auth/logout");
  check("déconnexion : /auth/logout appelé (200) et retour sur /app", lo?.status === 200 && /\/app$/.test(new URL(page.url()).pathname), `${lo?.status} ${page.url()}`);
  const rt = (await ctx.cookies(BASE + "/api/v1/auth/refresh")).find((c) => c.name === "refresh_token");
  check("déconnexion : cookie refresh_token effacé", !rt);
  const n0 = log.length;
  await page.goto(BASE + "/money/agent");
  await page.waitForURL(/\/connexion$/, { timeout: 20000 }).catch(() => {});
  check("après déconnexion, une page privée renvoie à la connexion (refresh 401)", /\/connexion$/.test(page.url()) && log.slice(n0).some((x) => x.path === "/api/v1/auth/refresh" && x.status === 401), page.url());
  await ctx.close();
}

// 7. Expiration du jeton d'accès (backend lancé avec ACCESS_TOKEN_EXPIRE_MINUTES=1) -------------------------------
if (PARTS.includes("expiry")) {
  const { ctx, page, log } = await newCtx();
  await uiLogin(page, "alice@example.com");
  await page.waitForURL((u) => !/connexion/.test(u.pathname), { timeout: 20000 }).catch(() => {});
  await page.goto(BASE + "/app/money");
  await page.waitForResponse((r) => r.url().endsWith("/api/v1/money/transfers"), { timeout: 20000 }).catch(() => {});
  const wait = Number(process.env.EXPIRY_WAIT_MS || 70000);
  console.log(`… attente ${wait / 1000} s (expiration du jeton d'accès)`);
  await sleep(wait);
  const n0 = log.length;
  await page.click('a[href="/app/factures"]').catch(() => {});
  await page.waitForResponse((r) => r.url().endsWith("/api/v1/money/invoices") && r.status() === 200, { timeout: 20000 }).catch(() => {});
  const seq = log.slice(n0).map((x) => `${x.path}:${x.status}`);
  const i401 = seq.findIndex((s) => s === "/api/v1/money/invoices:401");
  const iRef = seq.findIndex((s, i) => i > i401 && s === "/api/v1/auth/refresh:200");
  const iOk = seq.findIndex((s, i) => i > iRef && s === "/api/v1/money/invoices:200");
  check("jeton expiré : 401 → /auth/refresh 200 → rejeu 200, sans déconnexion", i401 >= 0 && iRef > i401 && iOk > iRef, seq.join(" "));
  await ctx.close();
}

if (shared) await shared.ctx.close();
await browser.close();
console.log(`\n${results.length - fails}/${results.length} OK, ${fails} échec(s)`);
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ base: BASE, at: new Date().toISOString(), results }, null, 2));
process.exit(fails ? 1 : 0);
