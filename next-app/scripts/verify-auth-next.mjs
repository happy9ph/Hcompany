// Auth Next / H-Money — vérification navigateur de bout en bout contre un backend LOCAL en mode SIMULÉ.
// Usage : BASE=http://127.0.0.1:3000 [OUT=f.json] [PART=guard,protect,login,persist,cookie,errors,refused,request,invoice,send,logout,expiry]
//         [CHROME=/usr/bin/google-chrome] node scripts/verify-auth-next.mjs
// Historique (12 déc.) : depuis la décision du 20 déc. (aucun backend local), le parcours de référence est scripts/verify-lot1-render.mjs.
// Prérequis : `next build` + `next start` avec HC_API_LIVE=1, HC_API_ALLOW_LOOPBACK=1 et API_ORIGIN=http://127.0.0.1:8000 (backend main, SQLite,
// MONEY_PROVIDER=simulated) ; comptes de test alice@example.com et bob@example.com (vérifiés), carol@example.com (NON vérifié),
// mot de passe TEST_PASSWORD (par défaut « Test-pass-123 »). Comptes et données FICTIFS, jamais de production.
// Garde-fou : le script refuse de continuer si l'API répond `simulated !== true` ou si BASE n'est pas une adresse locale.
import fs from "node:fs";
import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
let pw; try { pw = req("playwright"); } catch { pw = req("playwright-core"); }
const { chromium } = pw;

const BASE = process.env.BASE; if (!BASE) { console.error("BASE manquante"); process.exit(2); }
const PASS = process.env.TEST_PASSWORD || "Test-pass-123";
const PARTS = (process.env.PART || "guard,protect,login,persist,cookie,errors,refused,request,invoice,send,logout,expiry").split(",");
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
async function uiLogin(page, email, from = "/fr/connexion") {
  if (from) await page.goto(BASE + from);
  await page.waitForSelector('input[type="email"]', { timeout: 20000 });
  if (!(await page.locator('input[type="password"]').count())) await page.getByRole("button", { name: /préférez un mot de passe/i }).first().click(); // le mode par défaut est le code OTP
  await page.waitForSelector('input[type="password"]', { timeout: 10000 });
  const form = page.locator('form:has(input[type="password"])');
  await throttle();
  await form.locator('input[type="email"]').fill(email);
  await form.locator('input[type="password"]').fill(PASS);
  await form.locator('button[type="submit"]').click();
  await page.waitForURL((u) => !/connexion$/.test(u.pathname), { timeout: 20000 }).catch(() => {});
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
