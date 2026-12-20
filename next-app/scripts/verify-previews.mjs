import { matchMigrated } from "../src/lib/migrated-routes.js";
// Étape 2 (M3 Phase 1), révisé au lot 2 (20 déc. 2026) : les 4 anciennes routes d'aperçu servent désormais les VRAIES pages Vite portées.
// Contre un build SANS API (adaptateur sans réseau) : plus aucune mention « Aperçu de conception », aucune requête applicative ni
// écriture, rien dans le stockage, aucun jeton affiché. Le comportement AVEC API est vérifié par scripts/verify-auth-next.mjs (PART=lot2).
// Usage : BASE=http://127.0.0.1:3200 node scripts/verify-previews.mjs   (contre `next start`, sans API_ORIGIN)
// Les valeurs saisies et les jetons ci-dessous sont des textes factices : rien de réel n'est utilisé ni envoyé.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");

const BASE = process.env.BASE || "http://127.0.0.1:3200";
const ORIGIN = new URL(BASE).origin;
const PREVIEWS = ["/dashboard", "/settings", "/nouveau-mot-de-passe", "/oauth-callback"];
const FAKE = "FAKE-TOKEN-NE-PAS-UTILISER";
let ok = 0, ko = 0;
const check = (name, cond, detail = "") => { cond ? ok++ : ko++; if (!cond) console.log(`ECHEC ${name}${detail ? " — " + detail : ""}`); };
const allowedAsset = (u) => u.origin === ORIGIN && /^\/(_next\/|favicon|images\/|fonts\/|logo)|\.(woff2?|css|js|png|jpe?g|svg|ico|webp)$/.test(u.pathname);

const browser = await chromium.launch();
for (const vp of [{ w: 1280, h: 800 }, { w: 390, h: 844 }]) {
  for (const route of PREVIEWS) {
    const ctx = await browser.newContext({ viewport: { width: vp.w, height: vp.h }, locale: "fr-FR" });
    const page = await ctx.newPage(); const bad = [];
    page.on("request", (r) => {
      const u = new URL(r.url()); if (u.protocol === "data:" || u.protocol === "blob:") return;
      const isDoc = r.resourceType() === "document" && u.origin === ORIGIN && u.pathname === route.split("?")[0] && r.method() === "GET";
      // Préchargement / navigation de Next (en-tête `rsc`) vers une page du site : requête GET de page, sans donnée ni écriture.
      const isNextNav = r.method() === "GET" && u.origin === ORIGIN && !u.pathname.startsWith("/api") && r.headers()["rsc"] === "1";
      // M3-P2-M1 : navigation ou préchargement de page (GET document/fetch) vers une route migrée préfixée (/fr|/en + registre) après redirection du proxy : requête de page, sans donnée ni écriture.
      const isPilotDoc = ["document", "fetch"].includes(r.resourceType()) && r.method() === "GET" && u.origin === ORIGIN && /^\/(fr|en)\//.test(u.pathname) && !!matchMigrated(u.pathname.replace(/^\/(fr|en)/, ""));
      if (!isDoc && !isNextNav && !isPilotDoc && !(r.method() === "GET" && allowedAsset(u))) bad.push(`${r.method()} ${u.origin === ORIGIN ? u.pathname : u.origin} [${r.resourceType()}]`);
    });
    const url = BASE + route + (route === "/oauth-callback" ? `#access_token=${FAKE}&refresh_token=${FAKE}&new_account=1` : route === "/nouveau-mot-de-passe" ? `?token=${FAKE}` : "");
    await page.goto(url, { waitUntil: "networkidle" });
    const tag = `${route} [${vp.w}px]`;
    const text = await page.evaluate(() => document.body.innerText);
    check(`plus de mention « Aperçu de conception » (vraie page) ${tag}`, !/Aperçu de conception/.test(text));
    check(`la page affiche du contenu (pas d'écran vide ni d'erreur globale) ${tag}`, text.trim().length > 20 && !/Application error|Une erreur est survenue sur cette page/i.test(text), text.slice(0, 80));
    check(`le jeton factice n'est pas affiché ${tag}`, !text.includes(FAKE));

    // Interactions : saisie dans tous les champs puis clic sur tous les boutons de la zone principale (hors liens).
    const fields = await page.$$("main input:not([type=checkbox]):not([type=radio]):not([disabled]), main textarea");
    for (const f of fields) { try { await f.fill("Texte-factice-1A!"); } catch { /* champ non éditable */ } }
    const buttons = await page.$$("main button:not([disabled])");
    for (const b of buttons) { try { await b.click({ timeout: 1500, noWaitAfter: true }); } catch { /* bouton masqué ou désactivé */ } await page.waitForTimeout(150); }
    await page.waitForTimeout(500);
    check(`aucune requête applicative ni écriture ${tag}`, bad.length === 0, bad.slice(0, 3).join(" | "));

    const store = await page.evaluate(() => ({ ls: localStorage.length, ss: sessionStorage.length, ck: document.cookie }));
    check(`aucun stockage local ${tag}`, store.ls === 0 && store.ss === 0, JSON.stringify({ ls: store.ls, ss: store.ss }));
    check(`aucun jeton ni session en cookie ${tag}`, !/token|session|refresh|auth/i.test(store.ck), store.ck);
    const after = await page.evaluate(() => document.body.innerText);
    check(`aucun jeton affiché après interaction ${tag}`, !after.includes(FAKE));
    await ctx.close();
  }
}
await browser.close();
console.log(`${ok} vérifications OK, ${ko} en échec`);
process.exit(ko ? 1 : 0);
