// M3 Phase 2 / M1 — comparaison de performance dans UNE SEULE session (même machine, mêmes conditions) : REF-S, REF-D, M1.
// Usage : node scripts/perf-m1.mjs <sortie.json> avec les variables S, D, M (URL de base de chaque serveur de production déjà démarré).
//   REF-S = commit 3a5bffc (statique, avant l'étape 3) · REF-D = 05ff2e0 (dynamique) · M1 = branche M1.
// 3 tours ENTRELACÉS (S, D, M1, S, D, M1, …) après chauffe ; 3000 requêtes par mesure ; 1 / 20 / 100 connexions. Résultats bruts conservés tels quels.
// Mesures LOCALES (générateur de charge sur la même machine) : jamais des performances de production. Lecture seule (GET).
import fs from "node:fs";
const OUT = process.argv[2] || "perf-raw.json";
const SRV = { S: process.env.S, D: process.env.D, M: process.env.M };
const TOTAL = Number(process.env.TOTAL || 3000), ROUNDS = Number(process.env.ROUNDS || 3), CONCS = (process.env.CONCS || "1,20,100").split(",").map(Number);
// [libellé, famille, chemin REF-S, chemin REF-D, chemin M1]
const ROUTES = [
  ["/infos", "pilote", "/infos", "/infos", "/fr/infos"], ["/h/learning", "pilote", "/h/learning", "/h/learning", "/fr/h/learning"],
  ["/formations", "pilote", "/formations", "/formations", "/fr/formations"], ["/formations/1", "pilote", "/formations/1", "/formations/1", "/fr/formations/1"],
  ["/connexion", "pilote", "/connexion", "/connexion", "/fr/connexion"], ["/compte", "pilote", "/compte", "/compte", "/fr/compte"],
  ["/money/facture/EX-1", "P3", null, "/money/facture/EX-1", "/money/facture/EX-1"], ["/shopping/mes-commandes/EX-1", "P3", null, "/shopping/mes-commandes/EX-1", "/shopping/mes-commandes/EX-1"],
  ["/qr/EX-1", "neutre", null, "/qr/EX-1", "/qr/EX-1"],
];
async function load(base, route, total, conc) {
  const lat = []; let i = 0, err = 0; const t0 = performance.now();
  const w = async () => { while (i++ < total) { const s = performance.now(); try { const r = await fetch(base + route, { redirect: "manual" }); await r.arrayBuffer(); if (r.status !== 200) err++; } catch { err++; } lat.push(performance.now() - s); } };
  await Promise.all(Array.from({ length: conc }, w)); const el = (performance.now() - t0) / 1000; lat.sort((a, b) => a - b);
  const q = (p) => +lat[Math.min(lat.length - 1, Math.floor(lat.length * p))].toFixed(2);
  return { reqPerSec: +(lat.length / el).toFixed(1), p50: q(0.5), p95: q(0.95), p99: q(0.99), err };
}
const raw = [], t00 = Date.now();
for (const [k, v] of Object.entries(SRV)) if (!v) { console.error(`variable ${k} manquante`); process.exit(2); }
// chauffe
for (const [, , s, d, m] of ROUTES) for (const [key, p] of [["S", s], ["D", d], ["M", m]]) if (p) for (let i = 0; i < 20; i++) await (await fetch(SRV[key] + p, { redirect: "manual" })).arrayBuffer();
for (let round = 1; round <= ROUNDS; round++) for (const conc of CONCS) for (const [label, family, s, d, m] of ROUTES) for (const [key, p] of [["S", s], ["D", d], ["M", m]]) {
  if (!p) continue;
  const total = conc === 1 ? Math.min(TOTAL, 1500) : TOTAL; // 1 connexion : 1 500 requêtes (durée), noté dans le rapport
  const r = await load(SRV[key], p, total, conc);
  raw.push({ round, conc, label, family, server: key, path: p, total, ...r });
  console.log(`tour ${round} c=${conc} ${label} ${key} ${p} | ${r.reqPerSec} req/s | p50 ${r.p50} p95 ${r.p95} ms | err ${r.err}`);
  fs.writeFileSync(OUT, JSON.stringify({ meta: { node: process.version, cpus: (await import("node:os")).cpus().length, start: new Date(t00).toISOString(), SRV, TOTAL, ROUNDS, CONCS }, raw }, null, 1));
}
console.log(`terminé en ${((Date.now() - t00) / 60000).toFixed(1)} min`);
