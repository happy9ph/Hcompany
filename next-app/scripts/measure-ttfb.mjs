// Mesure (M3 étape 3) : TTFB (temps jusqu'aux en-têtes), poids du HTML et en-têtes de cache de quelques routes représentatives.
// Usage : BASE=http://127.0.0.1:3200 N=40 node scripts/measure-ttfb.mjs [libellé]   (contre `next start`, en local : mesure relative avant/après,
// pas une mesure de réseau réel). Lecture seule : GET de pages.
const BASE = process.env.BASE || "http://127.0.0.1:3200";
const N = Number(process.env.N || 40);
const ROUTES = (process.env.ROUTES || "/infos,/formations,/connexion,/dashboard,/app,/route-inexistante").split(",");
const HEADERS = [{}, { cookie: "hc_lang=en" }, { "accept-language": "en-GB,en;q=0.9" }];
const pct = (a, p) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * p))];
console.log(`# ${process.argv[2] || "mesure"} — N=${N} par route et par variante de requête`);
console.log("route | variante | TTFB médian ms | TTFB p95 ms | HTML Ko | cache-control | x-nextjs-cache | vary | lang");
for (const r of ROUTES) for (const [i, h] of HEADERS.entries()) {
  for (let k = 0; k < 3; k++) await (await fetch(BASE + r, { headers: h, redirect: "manual" })).text();
  const t = []; let last, size = 0;
  for (let k = 0; k < N; k++) { const s = performance.now(); last = await fetch(BASE + r, { headers: h, redirect: "manual" }); t.push(performance.now() - s); size = (await last.text()).length; if (k === N - 1) last.html = null; }
  const body = await (await fetch(BASE + r, { headers: h, redirect: "manual" })).text();
  const lang = (body.match(/<html[^>]*lang="([^"]*)"/) || [])[1] || "-";
  console.log([r, ["aucune", "cookie hc_lang=en", "Accept-Language en"][i], pct(t, 0.5).toFixed(1), pct(t, 0.95).toFixed(1), (size / 1024).toFixed(1), last.headers.get("cache-control") || "-", last.headers.get("x-nextjs-cache") || "-", last.headers.get("vary") || "-", lang].join(" | "));
}
