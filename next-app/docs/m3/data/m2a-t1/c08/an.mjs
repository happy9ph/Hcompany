// Analyse C-08 / M2-A T1 : node an.mjs <A|B> (cwd = dossier exp). Valeur d'une instance = médiane des 5 tours ; valeur d'un build = médiane des 5 instances.
// A : pilotes BASE et T1 contre REFS ; T1 contre BASE (impact du 8e motif) ; nouvelle route /interpretation (fr, en) : T1 contre BASE (route actuelle sans préfixe).
// B : P3/neutres BASE et T1 contre REFD ; T1 contre BASE.
import fs from "node:fs";
const P = process.argv[2]; const { raw } = JSON.parse(fs.readFileSync(`data/camp-${P}.json`));
const REF = P === "A" ? "REFS" : "REFD", I = (b) => ["a", "b", "c", "d", "e"].map((x) => `${b}_${x}`);
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const labels = [...new Set(raw.map((r) => r.label))], concs = [...new Set(raw.map((r) => r.conc))];
const val = (s, c, l, k) => med(raw.filter((r) => r.server === s && r.conc === c && r.label === l).map((r) => r[k]));
const build = (b, c, l, k) => med(I(b).map((s) => val(s, c, l, k)));
const pct = (x, y) => +(x / y * 100).toFixed(1);
const ratio = (v, ref, c, l) => ({ tp: pct(build(v, c, l, "reqPerSec"), build(ref, c, l, "reqPerSec")), p95: pct(build(v, c, l, "p95"), build(ref, c, l, "p95")) });
const breach = (r) => r.tp < 90 || r.p95 > 125;
const isNew = (l) => l.startsWith("/interpretation");
const out = { phase: P, ref: REF, rounds: Math.max(...raw.map((r) => r.round)), points: raw.length, errors: raw.reduce((a, r) => a + r.err + r.non200, 0), c08: {}, t1_vs_base: [], nouvelle_route: [], dispersion: {}, cpu_ms_req: {} };
console.log(`== Phase ${P} : ${raw.length} points, ${out.rounds} tours, erreurs ${out.errors}`);
for (const v of ["BASE", "T1"]) {
  const rows = []; let br = 0;
  for (const c of concs) for (const l of labels) { if (isNew(l)) continue; const r = ratio(v, REF, c, l); const bad = breach(r); if (bad) br++; rows.push({ c, l, ...r, bad }); }
  out.c08[v] = { breaches: br, of: rows.length, rows };
  console.log(`\n${v} vs ${REF} (médiane des 5 instances) : ${br}/${rows.length} dépassements`);
  for (const r of rows) console.log("  ", `c=${r.c} ${r.l}`.padEnd(34), `débit ${r.tp}%  p95 ${r.p95}%`, r.bad ? " ✗" : "");
}
console.log(`\nT1 contre BASE (impact du 8e motif de matcher ; >100 % de débit = T1 plus rapide) :`);
for (const c of concs) for (const l of labels) { if (isNew(l)) continue; const r = ratio("T1", "BASE", c, l); out.t1_vs_base.push({ c, l, ...r }); console.log("  ", `c=${c} ${l}`.padEnd(34), `débit ${r.tp}%  p95 ${r.p95}%`); }
if (P === "A") {
  console.log(`\nNouvelle route /interpretation : T1 (/fr ou /en, statique) contre BASE (/interpretation sans préfixe = état avant T1)`);
  for (const c of concs) for (const l of labels) { if (!isNew(l)) continue; const r = ratio("T1", "BASE", c, l); const bad = breach(r); out.nouvelle_route.push({ c, l, ...r, bad }); console.log("  ", `c=${c} ${l}`.padEnd(34), `débit ${r.tp}%  p95 ${r.p95}%`, bad ? " ✗" : ""); }
}
const sp = [];
for (const b of [REF, "BASE", "T1"]) for (const c of concs) for (const l of labels) { const v = I(b).map((s) => val(s, c, l, "reqPerSec")); sp.push([b, (Math.max(...v) - Math.min(...v)) / med(v) * 100]); }
for (const b of [REF, "BASE", "T1"]) { const x = sp.filter((y) => y[0] === b).map((y) => y[1]); out.dispersion[b] = { moy: +(x.reduce((a, c) => a + c) / x.length).toFixed(1), max: +Math.max(...x).toFixed(1) }; }
console.log("\ndispersion entre instances (max−min/médiane du débit) :", JSON.stringify(out.dispersion));
for (const b of [REF, "BASE", "T1"]) out.cpu_ms_req[b] = I(b).map((s) => +(raw.filter((r) => r.server === s).reduce((a, r) => a + r.server_cpu_ms_per_req, 0) / raw.filter((r) => r.server === s).length).toFixed(3));
console.log("ms CPU/req par instance :", JSON.stringify(out.cpu_ms_req));
// par instance : dépassements de chaque instance contre la médiane des 5 instances de référence (pilotes / P3)
out.par_instance = {};
for (const v of ["BASE", "T1"]) out.par_instance[v] = I(v).map((s) => { let n = 0; for (const c of concs) for (const l of labels) { if (isNew(l)) continue; const r = { tp: pct(val(s, c, l, "reqPerSec"), build(REF, c, l, "reqPerSec")), p95: pct(val(s, c, l, "p95"), build(REF, c, l, "p95")) }; if (breach(r)) n++; } return n; });
console.log("dépassements par instance :", JSON.stringify(out.par_instance));
fs.writeFileSync(`data/analyse-${P}.json`, JSON.stringify(out, null, 1));
