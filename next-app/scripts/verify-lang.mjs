// M3 étape 3 : cohérence de la langue dès le premier affichage (pas de « flash » fr → en, ni en → fr).
// Pour chaque route et chaque scénario, un MutationObserver (installé avant tout script de la page) enregistre l'attribut
// <html lang> et le texte visible à chaque changement du DOM. Échec si :
//   - <html lang> prend à un moment une autre valeur que la langue attendue ;
//   - un texte propre à l'AUTRE langue (mots présents seulement dans la version finale de l'autre langue) apparaît à un moment.
// Usage : BASE=http://127.0.0.1:3200 node scripts/verify-lang.mjs     Option : ONLY=/infos,/formations
// Lecture seule (navigation). Prérequis : Playwright + Chromium.
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE || "http://127.0.0.1:3200";
const ROUTES = (process.env.ONLY || "/infos,/formations,/connexion,/restaurant,/app,/confidentialite,/dashboard").split(",");
const SCENARIOS = [
  { name: "navigateur EN, sans cookie", locale: "en-US", cookie: null, expected: "en" },
  { name: "navigateur FR, sans cookie", locale: "fr-FR", cookie: null, expected: "fr" },
  { name: "navigateur FR, cookie hc_lang=en", locale: "fr-FR", cookie: "en", expected: "en" },
  { name: "navigateur EN, cookie hc_lang=fr", locale: "en-US", cookie: "fr", expected: "fr" },
  { name: "navigateur DE (non pris en charge), sans cookie", locale: "de-DE", cookie: null, expected: "fr" },
  { name: "navigateur EN, cookie invalide hc_lang=zz", locale: "en-US", cookie: "zz", expected: "en" },
];
// Enregistrement à chaque image affichée (requestAnimationFrame) : on ne retient que ce que l'utilisateur peut réellement voir.
// (Un observateur de mutations verrait aussi des états intermédiaires corrigés avant l'affichage.)
const WATCH = () => {
  window.__snaps = []; let last = "";
  const frame = () => {
    try {
      const lang = document.documentElement?.lang || ""; const text = (document.body?.innerText || "").toLowerCase().slice(0, 6000);
      if (lang + "|" + text !== last) { last = lang + "|" + text; window.__snaps.push({ lang, text }); }
    } catch (e) { window.__err = String(e); }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
};
const words = (t) => new Set((t.match(/[a-zàâçéèêëîïôûùüÿœ]{5,}/g) || []));
const browser = await chromium.launch(); let ok = 0, ko = 0;
const check = (n, c, d = "") => { c ? ok++ : ko++; if (!c) console.log(`ECHEC ${n}${d ? " — " + d : ""}`); };
async function run(route, sc) {
  const ctx = await browser.newContext({ locale: sc.locale, viewport: { width: 1280, height: 800 } });
  if (sc.cookie) await ctx.addCookies([{ name: "hc_lang", value: sc.cookie, url: BASE }]);
  await ctx.addInitScript(WATCH);
  const p = await ctx.newPage(); await p.goto(BASE + route, { waitUntil: "load" }); await p.waitForTimeout(2500);
  const snaps = await p.evaluate(() => window.__snaps); await ctx.close(); return snaps;
}
for (const route of ROUTES) {
  const ref = {};
  for (const l of ["fr", "en"]) { const s = await run(route, { locale: l === "fr" ? "fr-FR" : "en-US", cookie: l }); ref[l] = { fin: words(s[s.length - 1].text), all: new Set(s.flatMap((x) => [...words(x.text)])) }; }
  // Mots propres à une langue = présents dans la version finale de cette langue et dans AUCUN état de l'autre langue
  // (l'union de tous les états évite de prendre pour une fuite un contenu animé qui change de mot d'une image à l'autre).
  const onlyFr = [...ref.fr.fin].filter((w) => !ref.en.all.has(w)); const onlyEn = [...ref.en.fin].filter((w) => !ref.fr.all.has(w));
  const frozen = route === "/dashboard"; // gabarit d'aperçu : français uniquement, pas de version anglaise
  for (const sc of SCENARIOS) {
    const exp = frozen ? "fr" : sc.expected;
    const snaps = await run(route, sc);
    const langs = [...new Set(snaps.map((s) => s.lang).filter(Boolean))];
    check(`${route} — ${sc.name} : <html lang> attendu ${sc.expected}, vu ${langs.join("/")}`, langs.length === 1 && langs[0] === sc.expected);
    if (!frozen) {
      const other = exp === "fr" ? onlyEn : onlyFr; const set = new Set(other);
      const leak = snaps.findIndex((s) => [...words(s.text)].some((w) => set.has(w)));
      check(`${route} — ${sc.name} : aucun texte ${exp === "fr" ? "anglais" : "français"} à aucun moment`, leak < 0, leak >= 0 ? `instantané ${leak}/${snaps.length} : ${[...words(snaps[leak].text)].filter((w) => set.has(w)).slice(0, 4).join(", ")}` : "");
    }
  }
}
await browser.close();
console.log(`${ok} vérifications OK, ${ko} en échec`); process.exit(ko ? 1 : 0);
