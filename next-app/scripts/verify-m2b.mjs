// M2-B1 / M2-B2 — routes à jeton ou code (servies sans préfixe, D-03/D-B1) et état de navigation (history.state).
// Usage : BASE=http://127.0.0.1:3501 [OUT=fichier.json] [PART=http,browser,flows] node scripts/verify-m2b.mjs   (serveur `next start` SANS API_ORIGIN)
// Lecture seule : aucune session, aucun backend, jetons SYNTHÉTIQUES. Chrome via Playwright (voir les rapports M2-A pour l'exécutable système).
//  1. HTTP brut (http.request, chemin et requête envoyés tels quels) : 200, aucun Location, aucun Set-Cookie, no-store, en-têtes de sécurité ;
//     404 sous /fr, /en, /FR.
//  2. Navigateur : l'URL vue par la page au chargement (avant tout code applicatif) est identique OCTET POUR OCTET à l'URL envoyée,
//     ancre comprise ; le jeton n'est ni affiché, ni envoyé dans une autre requête, ni à un tiers ; comportement visible documenté.
//  3. Parcours (M2-B2) : l'état de navigation passe de page en page via history.state, survit au rechargement, au retour et à l'avance,
//     n'apparaît jamais dans l'URL ni dans le stockage du navigateur ; une navigation sans état reste sans état.
//  4. F8 (PART=f8, inclus dans flows) : navigation DOUCE avec état (même mise en page racine), état lu au PREMIER rendu de la page
//     d'arrivée. Les appels qui exigent l'API (ForgotPassword après envoi réussi) sont rejoués à l'identique en appelant la fonction
//     navigate() de la page elle-même (useNavigate de l'adaptateur, retrouvée dans l'arbre React) : aucun code applicatif modifié.
import fs from "node:fs";
import http from "node:http";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const BASE = process.env.BASE; if (!BASE) { console.error("BASE manquante"); process.exit(2); }
const PARTS = (process.env.PART || "http,browser,flows").split(",");
const ORIGIN = new URL(BASE).origin;
const ROUTES = ["/demande-partenariat", "/connexion-qr", "/scanner", "/qr/ABCDEFGH12", "/verifier", "/mot-de-passe-oublie", "/nouveau-mot-de-passe"];
const RAWS = ["", "?token=a%2Bb%2F%3D&state=x&x=1&x=2", "?t=a+b&u=%20&u=%2B", "?code=AbC-1_2.3~4&redirect=%2Fapp%3Fa%3D1%26b%3D2", "?a=%E2%82%AC&b=%c3%a9&c=%25",
  "?empty=&=novalue&flag", "?x=1&&y=2", "?a=%2b&b=%2f&c=%3d", "?q=%7e%7E~", "?k=a%20b+c", "?z=%00%0a", "?token=" + "A".repeat(900), "?token=SYNTH-tok_1.2~3"];
const SECURITY = ["x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy", "strict-transport-security", "cross-origin-opener-policy"];
const results = []; let fails = 0;
const check = (name, ok, detail = "") => { results.push({ name, ok, detail }); if (!ok) fails++; console.log(`${ok ? "OK  " : "ÉCHEC"} ${name}${detail ? " — " + detail : ""}`); };

function raw(pathAndQuery) {
  const u = new URL(BASE);
  return new Promise((resolve, reject) => {
    const r = http.request({ host: u.hostname, port: u.port, method: "GET", path: pathAndQuery, headers: { "accept-language": "en", accept: "text/html" } }, (res) => { res.resume(); res.on("end", () => resolve(res)); });
    r.on("error", reject); r.end();
  });
}

if (PARTS.includes("http")) {
  for (const p of ROUTES) for (const q of RAWS) {
    const res = await raw(p + q); const h = res.headers;
    const ok = res.statusCode === 200 && !h.location && !h["set-cookie"] && /no-store/.test(h["cache-control"] || "") && SECURITY.every((k) => h[k]) && /camera=\(self\)/.test(h["permissions-policy"] || "");
    check(`HTTP ${p}${q.slice(0, 40)}${q.length > 40 ? "…" : ""} : 200 sans redirection ni cookie, no-store, en-têtes de sécurité`, ok, JSON.stringify({ s: res.statusCode, loc: h.location ?? null, sc: h["set-cookie"] ?? null, cc: h["cache-control"] }));
  }
  for (const p of ROUTES) for (const pre of ["/fr", "/en", "/FR"]) {
    const res = await raw(pre + p + "?token=SYNTH");
    check(`HTTP ${pre}${p} : 404 natif, sans redirection`, res.statusCode === 404 && !res.headers.location, `s=${res.statusCode}`);
  }
}

const browser = (PARTS.includes("browser") || PARTS.includes("flows") || PARTS.includes("f8")) ? await chromium.launch() : null;
const behaviour = {};

if (PARTS.includes("browser")) {
  for (const p of ROUTES) for (const q of RAWS) {
    const ctx = await browser.newContext({ locale: "fr-FR" }); const seen = [];
    await ctx.exposeBinding("__hcSeen", (_src, href) => { seen.push(href); });
    await ctx.addInitScript(() => { window.__hcSeen(location.href); }); // URL vue par CHAQUE document, avant tout code applicatif
    const page = await ctx.newPage(); const sent = `${BASE}${p}${q}#frag-1`;
    const tokenVal = new URLSearchParams(q).get("token");
    const leaks = [];
    page.on("request", (r) => {
      const u = r.url(); if (u.startsWith("data:") || u.startsWith("blob:")) return;
      const isDoc = r.resourceType() === "document" && r.frame() === page.mainFrame() && u.split("#")[0] === sent.split("#")[0];
      if (new URL(u).origin !== ORIGIN) leaks.push(`tiers ${new URL(u).origin}`);
      else if (!isDoc && tokenVal && tokenVal.length > 3 && (u.includes(encodeURIComponent(tokenVal)) || u.includes(q.slice(1)))) leaks.push(`jeton dans ${r.method()} ${new URL(u).pathname} [${r.resourceType()}]`);
    });
    await page.goto(sent, { waitUntil: "load" }); await page.waitForTimeout(1500);
    const s = { initial: seen.find((h) => h !== "about:blank"), ...(await page.evaluate(() => ({ href: location.href, text: document.body.innerText }))) };
    check(`NAV ${p}${q.slice(0, 40)}${q.length > 40 ? "…" : ""} : URL reçue par la page identique octet pour octet (ancre comprise)`, s.initial === sent, s.initial === sent ? "" : `envoyé ${sent} / reçu ${s.initial}`);
    check(`NAV ${p}${q.slice(0, 30)} : jeton ni affiché, ni réémis, aucun tiers`, leaks.length === 0 && !(tokenVal && tokenVal.length > 3 && s.text.includes(tokenVal)), leaks.slice(0, 3).join(" | "));
    if (q === RAWS[1]) behaviour[p] = { urlFinale: s.href.replace(ORIGIN, ""), texte: s.text.replace(/\s+/g, " ").slice(0, 220) };
    await ctx.close();
  }
}

if (PARTS.includes("flows") || PARTS.includes("f8")) {
  const newPage = async (locale = "fr-FR", cookies = []) => {
    const ctx = await browser.newContext({ locale }); // hc_consent : masque le bandeau cookies (il couvre les liens du bas de page)
    await ctx.addCookies([{ name: "hc_consent", value: "essential" }, ...cookies].map((c) => ({ ...c, url: BASE })));
    const page = await ctx.newPage(); const redirects = [];
    page.on("response", (r) => { if (r.status() >= 300 && r.status() < 400 && r.request().resourceType() === "document") redirects.push(new URL(r.url()).pathname); });
    return { ctx, page, redirects };
  };
  const snap = (page) => page.evaluate(() => ({ path: location.pathname + location.search, usr: history.state?.usr ?? null, idx: window.navigation?.currentEntry?.index ?? null, fwd: window.navigation?.canGoForward ?? null, ls: Object.keys(localStorage), ss: Object.keys(sessionStorage), text: document.querySelector("main")?.innerText || document.body.innerText }));
  const settle = (page, ms = 2200) => page.waitForTimeout(ms);
  const J = (x) => JSON.stringify(x);
  const flows = {};
  // navigate() de l'adaptateur (useNavigate : useMemo dont les dépendances sont [routeur Next, fonction href]) du composant le plus proche de `sel`.
  const callNavigate = (page, sel, to, opts) => page.evaluate(([sel, to, opts]) => {
    const el = document.querySelector(sel); if (!el) return "élément absent";
    let f = el[Object.keys(el).find((k) => k.startsWith("__reactFiber$"))];
    for (; f; f = f.return) for (let h = f.memoizedState; h && typeof h === "object" && "next" in h; h = h.next) {
      const m = h.memoizedState;
      if (Array.isArray(m) && typeof m[0] === "function" && Array.isArray(m[1]) && m[1].length === 2 && typeof m[1][0]?.push === "function" && typeof m[1][0]?.prefetch === "function" && typeof m[1][1] === "function") { m[0](to, opts); return "ok"; }
    }
    return "navigate introuvable";
  }, [sel, to, opts]);

  if (PARTS.includes("flows")) {
  // F1 : /fr/connexion → /verifier (e-mail, objectif, destination), rechargement, retour, avance.
  { const { ctx, page } = await newPage(); const st = [];
    await page.goto(`${BASE}/fr/connexion`, { waitUntil: "networkidle" }); await settle(page, 800);
    await page.fill('input[type="email"]', "flux1@example.test", { timeout: 5000 }).then(() => page.press('input[type="email"]', "Enter")).catch(() => {}); await settle(page);
    st.push(await snap(page));
    await page.reload(); await settle(page); st.push(await snap(page));
    await page.evaluate(() => history.back()); await settle(page); st.push(await snap(page));
    await page.evaluate(() => history.forward()); await settle(page); st.push(await snap(page));
    const [a, b, c, d] = st;
    check("F1 /fr/connexion → /verifier : l'écran du code affiche l'e-mail (état transmis)", a.path === "/verifier" && a.text.includes("flux1@example.test") && a.usr?.email === "flux1@example.test" && a.usr?.purpose === "login", J({ path: a.path, usr: a.usr }));
    check("F1 rechargement de /verifier : l'état est conservé", b.path === "/verifier" && b.text.includes("flux1@example.test"), J({ path: b.path, usr: b.usr }));
    check("F1 retour arrière : /fr/connexion, historique « suivant » conservé", c.path === "/fr/connexion" && c.fwd === true, J({ path: c.path, fwd: c.fwd }));
    check("F1 avance : /verifier avec son état", d.path === "/verifier" && d.text.includes("flux1@example.test"), J({ path: d.path, usr: d.usr }));
    check("F1 aucune donnée d'état dans l'URL ni dans le stockage du navigateur", st.every((x) => !/flux1|example\.test/.test(x.path)) && st.every((x) => x.ls.length === 0 && x.ss.length === 0), J(st.map((x) => ({ ls: x.ls, ss: x.ss }))));
    flows.F1 = st.map(({ text, ...r }) => r); await ctx.close(); }

  // F2/F3 : /scanner et /qr/:code non connectés → « Se connecter » → /fr/connexion avec la page de retour, sans 307 ; puis /verifier.
  for (const [id, start, back] of [["F2", "/scanner", "/scanner"], ["F3", "/qr/ABCDEFGH12", "/qr/ABCDEFGH12"]]) {
    const { ctx, page, redirects } = await newPage();
    await page.goto(`${BASE}${start}`, { waitUntil: "networkidle" }); await settle(page, 800);
    await page.click('main a[href="/connexion"]', { timeout: 5000 }).catch(() => {}); await settle(page); const a = await snap(page);
    await page.fill('input[type="email"]', "flux2@example.test", { timeout: 5000 }).then(() => page.press('input[type="email"]', "Enter")).catch(() => {}); await settle(page); const b = await snap(page);
    check(`${id} ${start} → « Se connecter » : /fr/connexion reçoit redirectTo=${back}`, a.path === "/fr/connexion" && a.usr?.redirectTo === back, J({ path: a.path, usr: a.usr, redirections307: redirects }));
    check(`${id} puis /verifier : redirectTo=${back} transmis`, b.path === "/verifier" && b.usr?.redirectTo === back && b.usr?.email === "flux2@example.test", J({ path: b.path, usr: b.usr }));
    flows[id] = [a, b].map(({ text, ...r }) => r); await ctx.close();
  }

  // F4 : langue — cookie hc_lang=en (navigateur en français) : /scanner → /en/connexion directement ; /en/connexion → /verifier.
  { const { ctx, page, redirects } = await newPage("fr-FR", [{ name: "hc_lang", value: "en" }]);
    await page.goto(`${BASE}/scanner`, { waitUntil: "networkidle" }); await settle(page, 800);
    await page.click('main a[href="/connexion"]', { timeout: 5000 }).catch(() => {}); await settle(page); const a = await snap(page);
    check("F4 cookie hc_lang=en : /scanner → /en/connexion (langue du proxy), état transmis, aucun 307", a.path === "/en/connexion" && a.usr?.redirectTo === "/scanner" && redirects.length === 0, J({ path: a.path, usr: a.usr, redirections307: redirects }));
    flows.F4 = [a].map(({ text, ...r }) => r); await ctx.close(); }
  { const { ctx, page, redirects } = await newPage("en-US");
    await page.goto(`${BASE}/scanner`, { waitUntil: "networkidle" }); await settle(page, 800);
    await page.click('main a[href="/connexion"]', { timeout: 5000 }).catch(() => {}); await settle(page); const a = await snap(page);
    check("F4 navigateur en anglais sans cookie : /scanner → /en/connexion (Accept-Language), état transmis, aucun 307", a.path === "/en/connexion" && a.usr?.redirectTo === "/scanner" && redirects.length === 0, J({ path: a.path, usr: a.usr, redirections307: redirects }));
    flows.F4b = [a].map(({ text, ...r }) => r); await ctx.close(); }

  // F5 : une navigation SANS état reste sans état (lien « changer d'e-mail » de /verifier) ; F6 : accès direct à /verifier inchangé.
  { const { ctx, page } = await newPage();
    await page.goto(`${BASE}/fr/connexion`, { waitUntil: "networkidle" }); await settle(page, 800);
    await page.fill('input[type="email"]', "flux5@example.test", { timeout: 5000 }).then(() => page.press('input[type="email"]', "Enter")).catch(() => {}); await settle(page);
    await page.click('main a[href="/connexion"]', { timeout: 5000 }).catch(() => {}); await settle(page); const a = await snap(page);
    check("F5 /verifier → lien sans état vers /connexion : /fr/connexion sans état", a.path === "/fr/connexion" && a.usr === null, J({ path: a.path, usr: a.usr }));
    flows.F5 = [a].map(({ text, ...r }) => r); await ctx.close(); }
  { const { ctx, page } = await newPage();
    await page.goto(`${BASE}/verifier`, { waitUntil: "networkidle" }); await settle(page); const a = await snap(page);
    check("F6 accès direct à /verifier (sans état) : renvoi vers /connexion comme dans Vite (puis /fr/connexion)", a.path === "/fr/connexion", J({ path: a.path }));
    flows.F6 = [a].map(({ text, ...r }) => r); await ctx.close(); }

  // F7 : /mot-de-passe-oublie (API non branchée) : le bouchon refuse l'envoi, aucune navigation ni état écrit. La transmission de
  //      l'état de ForgotPassword vers /verifier (appel fait après un envoi réussi) est couverte par F8a.
  { const { ctx, page } = await newPage();
    await page.goto(`${BASE}/mot-de-passe-oublie`, { waitUntil: "networkidle" }); await settle(page, 800);
    await page.fill('input[type="email"]', "flux7@example.test", { timeout: 5000 }).then(() => page.press('input[type="email"]', "Enter")).catch(() => {}); await settle(page); const a = await snap(page);
    check("F7 /mot-de-passe-oublie : envoi refusé par le bouchon (pas d'API, hors périmètre), reste sur la page, aucun état écrit", a.path === "/mot-de-passe-oublie" && a.usr === null, J({ path: a.path, usr: a.usr, texte: a.text.replace(/\s+/g, " ").slice(0, 160) }));
    flows.F7 = [a].map(({ text, ...r }) => ({ ...r, texte: text.replace(/\s+/g, " ").slice(0, 200) })); await ctx.close(); }

  }

  // F8a : ForgotPassword → /verifier (navigation douce dans la racine sans préfixe), appel exact de la page après envoi réussi.
  { const { ctx, page, redirects } = await newPage(); const st = [];
    await page.goto(`${BASE}/mot-de-passe-oublie`, { waitUntil: "networkidle" }); await settle(page, 800);
    await page.fill('input[type="email"]', "flux8@example.test");
    const r = await callNavigate(page, 'input[type="email"]', "/verifier", { state: { email: "flux8@example.test", purpose: "reset_password" } });
    await settle(page); st.push(await snap(page));
    await page.reload(); await settle(page); st.push(await snap(page));
    await page.evaluate(() => history.back()); await settle(page); st.push(await snap(page));
    await page.evaluate(() => history.forward()); await settle(page); st.push(await snap(page));
    const [a, b, c, d] = st;
    check("F8a ForgotPassword → /verifier (navigation douce) : e-mail affiché dès le premier rendu, aucun renvoi vers /connexion", r === "ok" && a.path === "/verifier" && a.text.includes("flux8@example.test") && a.usr?.purpose === "reset_password" && redirects.length === 0, J({ appel: r, path: a.path, usr: a.usr, redirections: redirects }));
    check("F8a rechargement de /verifier : état conservé", b.path === "/verifier" && b.text.includes("flux8@example.test"), J({ path: b.path, usr: b.usr }));
    check("F8a retour : /mot-de-passe-oublie sans état, « suivant » conservé", c.path === "/mot-de-passe-oublie" && c.usr === null && c.fwd === true, J({ path: c.path, usr: c.usr, fwd: c.fwd }));
    check("F8a avance : /verifier avec son état", d.path === "/verifier" && d.text.includes("flux8@example.test"), J({ path: d.path, usr: d.usr }));
    check("F8a clés internes de Next conservées avec l'état", await page.evaluate(() => !!(history.state?.__NA && history.state?.__PRIVATE_NEXTJS_INTERNALS_TREE && history.state?.usr)), "");
    flows.F8a = st.map(({ text, ...r }) => r); await ctx.close(); }

  // F8b : /fr/compte (non connecté) → <Navigate to="/connexion" state={{ redirectTo: "/compte" }} replace /> → /fr/connexion (navigation douce),
  //       puis /verifier reçoit redirectTo ; retour, rechargement.
  { const { ctx, page, redirects } = await newPage(); const st = [];
    await page.goto(`${BASE}/fr/compte`, { waitUntil: "networkidle" }); await settle(page); st.push(await snap(page));
    await page.reload(); await settle(page); st.push(await snap(page));
    await page.fill('input[type="email"]', "flux8b@example.test", { timeout: 5000 }).then(() => page.press('input[type="email"]', "Enter")).catch(() => {}); await settle(page); st.push(await snap(page));
    await page.evaluate(() => history.back()); await settle(page); st.push(await snap(page));
    const [a, b, c, d] = st;
    check("F8b /fr/compte → /fr/connexion (remplacement) : redirectTo=/compte sur l'entrée, sans 307", a.path === "/fr/connexion" && a.usr?.redirectTo === "/compte" && redirects.length === 0, J({ path: a.path, usr: a.usr, redirections: redirects }));
    check("F8b rechargement de /fr/connexion : état conservé", b.path === "/fr/connexion" && b.usr?.redirectTo === "/compte", J({ path: b.path, usr: b.usr }));
    check("F8b puis /verifier : redirectTo=/compte transmis", c.path === "/verifier" && c.usr?.redirectTo === "/compte", J({ path: c.path, usr: c.usr }));
    check("F8b retour : /fr/connexion avec son état", d.path === "/fr/connexion" && d.usr?.redirectTo === "/compte", J({ path: d.path, usr: d.usr }));
    flows.F8b = st.map(({ text, ...r }) => r); await ctx.close(); }

  // F8c : premier rendu dans la racine /fr : /fr/creer-un-compte → navigate("/connexion", { state: { mode: "partner" } }) → /fr/connexion.
  //       SignIn lit mode dans useState (premier rendu SEULEMENT) : l'espace partenaire doit s'afficher.
  { const { ctx, page } = await newPage();
    await page.goto(`${BASE}/fr/creer-un-compte`, { waitUntil: "networkidle" }); await settle(page, 800);
    const r = await callNavigate(page, "main input", "/connexion", { state: { mode: "partner", redirectTo: "/dashboard" } });
    await settle(page); const a = await snap(page);
    check("F8c /fr/creer-un-compte → /fr/connexion (navigation douce) : mode partenaire lu au premier rendu", r === "ok" && a.path === "/fr/connexion" && /Espace partenaire/.test(a.text) && a.usr?.mode === "partner", J({ appel: r, path: a.path, usr: a.usr }));
    // A-2 : une navigation SANS état depuis une entrée qui en a un ne doit pas lire l'ancien état.
    const r2 = await callNavigate(page, "main input", "/creer-un-compte", {}); await settle(page); const b = await snap(page);
    check("F8c puis navigation sans état : aucun état (pas de lecture de l'ancien)", r2 === "ok" && b.path === "/fr/creer-un-compte" && b.usr === null, J({ appel: r2, path: b.path, usr: b.usr }));
    flows.F8c = [a, b].map(({ text, ...r }) => r); await ctx.close(); }

  behaviour.flows = flows;
}

if (browser) await browser.close();
if (process.env.OUT) fs.writeFileSync(process.env.OUT, JSON.stringify({ base: BASE, date: new Date().toISOString(), ok: results.filter((r) => r.ok).length, echecs: fails, results, behaviour }, null, 2));
console.log(`\n${results.length - fails} OK, ${fails} échec(s)`);
process.exit(fails ? 1 : 0);
