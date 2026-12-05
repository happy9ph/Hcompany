// Analyse des résultats bruts de scripts/perf-m1.mjs : médiane des tours, rapports M1/référence, seuils C-08 (≥ 90 % du débit, p95 ≤ 125 %).
import fs from "node:fs";
const { meta, raw } = JSON.parse(fs.readFileSync(process.argv[2], "utf8"));
const med = (a) => { const s = a.slice().sort((x, y) => x - y); const n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const key = (r) => `${r.conc}|${r.label}|${r.server}`;
const g = new Map(); for (const r of raw) { const k = key(r); (g.get(k) || g.set(k, []).get(k)).push(r); }
const m = (conc, label, srv, f) => { const a = g.get(`${conc}|${label}|${srv}`); return a ? med(a.map((x) => x[f])) : null; };
const labels = [...new Set(raw.map((r) => r.label))], concs = [...new Set(raw.map((r) => r.conc))];
const rounds = Math.max(...raw.map((r) => r.round));
console.log(`# Comparaison M1 (session unique) — ${meta.cpus} vCPU, Node ${meta.node}, ${rounds} tours entrelacés, médiane des tours\n`);
console.log("conc | route | famille | réf. | réf. req/s | M1 req/s | M1/réf. débit | réf. p95 ms | M1 p95 ms | M1/réf. p95 | seuils (≥90 % / ≤125 %)");
console.log("---|---|---|---|---|---|---|---|---|---|---");
let fail = 0; const failing = [];
for (const conc of concs) for (const label of labels) {
  const fam = raw.find((r) => r.label === label).family; const ref = fam === "pilote" ? "S" : "D";
  const rt = m(conc, label, ref, "reqPerSec"), mt = m(conc, label, "M", "reqPerSec"), rp = m(conc, label, ref, "p95"), mp = m(conc, label, "M", "p95");
  if (rt == null || mt == null) continue;
  const tr = mt / rt, pr = mp / rp; const okT = tr >= 0.9, okP = pr <= 1.25; const gated = conc !== 1; // seuils évalués à 20 et 100 connexions (C-08) ; 1 connexion : informatif
  if (gated && !(okT && okP)) { fail++; failing.push(`${conc}|${label}`); }
  console.log(`${conc} | ${label} | ${fam} | REF-${ref} | ${rt} | ${mt} | ${(tr * 100).toFixed(0)} % | ${rp} | ${mp} | ${(pr * 100).toFixed(0)} % | ${gated ? (okT && okP ? "OK" : "DÉPASSÉ") : "informatif"}`);
}
// contexte : REF-D vs REF-S sur les pilotes (coût de l'étape 3)
console.log("\n# Contexte : REF-D (dynamique) / REF-S (statique), pilotes");
for (const conc of concs) for (const label of labels.filter((l) => raw.find((r) => r.label === l).family === "pilote")) { const s = m(conc, label, "S", "reqPerSec"), d = m(conc, label, "D", "reqPerSec"); if (s && d) console.log(`${conc} | ${label} | S ${s} | D ${d} | D/S ${(d / s * 100).toFixed(0)} %`); }
// dispersion entre tours (bruit)
console.log("\n# Dispersion entre tours (max/min du débit) — pour juger du bruit");
const disp = [...g.entries()].map(([k, a]) => [k, Math.max(...a.map((x) => x.reqPerSec)) / Math.min(...a.map((x) => x.reqPerSec))]).sort((x, y) => y[1] - x[1]).slice(0, 6);
for (const [k, v] of disp) console.log(`${k} : ${(v * 100 - 100).toFixed(0)} % d'écart max entre tours`);
console.log(`\nSeuils dépassés (20 et 100 connexions) : ${fail}${fail ? " → " + failing.join(", ") : ""}`);
console.log(`Erreurs de requête (toutes mesures) : ${raw.reduce((a, r) => a + r.err, 0)}`);
