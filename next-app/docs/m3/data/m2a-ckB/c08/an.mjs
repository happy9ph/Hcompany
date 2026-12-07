// Analyse C-08 / M2-A point de contrôle B : node an.mjs <A|B|C> (cwd = dossier exp). Même méthode que m2a-t1/c08/an.mjs :
// valeur d'une instance = médiane des 5 tours ; valeur d'un build = médiane des 5 instances. Seuils inchangés : débit ≥ 90 %, p95 ≤ 125 %.
// A : pilotes BASE et T6 contre REFS ; T6 contre BASE (coût cumulé des 7 entrées M2-A du matcher) ; /interpretation : T6 (/fr) contre BASE (sans préfixe).
// B : P3/neutres BASE et T6 contre REFD ; T6 contre BASE.
// C : nouvelles routes T2/T6 : T6 (/fr, statique) contre BASE (route actuelle sans préfixe).
import fs from "node:fs";
const P = process.argv[2]; const { raw } = JSON.parse(fs.readFileSync(`data/camp-${P}.json`));
const REF = P === "A" ? "REFS" : P === "B" ? "REFD" : null, I = (b) => ["a", "b", "c", "d", "e"].map((x) => `${b}_${x}`);
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const labels = [...new Set(raw.map((r) => r.label))], concs = [...new Set(raw.map((r) => r.conc))];
const val = (s, c, l, k) => med(raw.filter((r) => r.server === s && r.conc === c && r.label === l).map((r) => r[k]));
const build = (b, c, l, k) => med(I(b).map((s) => val(s, c, l, k)));
const pct = (x, y) => +(x / y * 100).toFixed(1);
const ratio = (v, ref, c, l) => ({ tp: pct(build(v, c, l, "reqPerSec"), build(ref, c, l, "reqPerSec")), p95: pct(build(v, c, l, "p95"), build(ref, c, l, "p95")) });
const breach = (r) => r.tp < 90 || r.p95 > 125;
const isNew = (l) => P === "C" || l === "/interpretation";
const out = { phase: P, ref: REF, rounds: Math.max(...raw.map((r) => r.round)), points: raw.length, errors: raw.reduce((a, r) => a + r.err + r.non200, 0), c08: {}, t3_vs_base: [], nouvelles_routes: [], dispersion: {}, valeurs: {} };
console.log(`== Phase ${P} : ${raw.length} points, ${out.rounds} tours, erreurs ${out.errors}`);
if (REF) for (const v of ["BASE", "T6"]) {
  const rows = []; let br = 0;
  for (const c of concs) for (const l of labels) { if (isNew(l)) continue; const r = ratio(v, REF, c, l); const bad = breach(r); if (bad) br++; rows.push({ c, l, ...r, bad }); }
  out.c08[v] = { breaches: br, of: rows.length, rows };
  console.log(`\n${v} vs ${REF} (médiane des 5 instances) : ${br}/${rows.length} dépassements`);
  for (const r of rows) console.log("  ", `c=${r.c} ${r.l}`.padEnd(34), `débit ${r.tp}%  p95 ${r.p95}%`, r.bad ? " ✗" : "");
}
if (P !== "C") {
  console.log(`\nT6 contre BASE (coût cumulé des entrées M2-A du matcher ; >100 % de débit = T6 plus rapide) :`);
  for (const c of concs) for (const l of labels) { if (isNew(l)) continue; const r = ratio("T6", "BASE", c, l); out.t3_vs_base.push({ c, l, ...r }); console.log("  ", `c=${c} ${l}`.padEnd(34), `débit ${r.tp}%  p95 ${r.p95}%`); }
}
const nl = labels.filter(isNew);
if (nl.length) {
  console.log(`\nRoutes M2-A : T6 (/fr, statique) contre BASE (même route sans préfixe = état avant M2-A)`);
  for (const c of concs) for (const l of nl) { const r = ratio("T6", "BASE", c, l); const bad = breach(r); out.nouvelles_routes.push({ c, l, ...r, bad }); console.log("  ", `c=${c} ${l}`.padEnd(34), `débit ${r.tp}%  p95 ${r.p95}%`, bad ? " ✗" : ""); }
}
const bs = REF ? [REF, "BASE", "T6"] : ["BASE", "T6"];
for (const b of bs) { const x = []; for (const c of concs) for (const l of labels) { const v = I(b).map((s) => val(s, c, l, "reqPerSec")); x.push((Math.max(...v) - Math.min(...v)) / med(v) * 100); out.valeurs[`${b} c=${c} ${l}`] = v; } out.dispersion[b] = { moy: +(x.reduce((a, c) => a + c) / x.length).toFixed(1), max: +Math.max(...x).toFixed(1) }; }
console.log("\ndispersion entre instances (max−min/médiane du débit) :", JSON.stringify(out.dispersion));
if (REF) { out.par_instance = {}; for (const v of ["BASE", "T6"]) out.par_instance[v] = I(v).map((s) => { let n = 0; for (const c of concs) for (const l of labels) { if (isNew(l)) continue; const r = { tp: pct(val(s, c, l, "reqPerSec"), build(REF, c, l, "reqPerSec")), p95: pct(val(s, c, l, "p95"), build(REF, c, l, "p95")) }; if (breach(r)) n++; } return n; }); console.log("dépassements par instance :", JSON.stringify(out.par_instance)); }
fs.writeFileSync(`data/analyse-${P}.json`, JSON.stringify(out, null, 1));
