// Investigation /compte : node an.mjs (cwd = dossier exp). Même méthode que C-08 (médiane des tours par instance, médiane des 5 instances par build),
// plus : valeurs par instance, dispersion, test de permutation (BASE contre T1 et T3, par instance) et stabilité par moitié de campagne (tours 1-5 / 6-10).
import fs from "node:fs";
const { raw } = JSON.parse(fs.readFileSync("data/camp.json"));
const B = ["BASE", "T1", "T3"], X = ["a", "b", "c", "d", "e"];
const med = (a) => { const s = [...a].sort((x, y) => x - y), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };
const labels = [...new Set(raw.map((r) => r.label))], concs = [...new Set(raw.map((r) => r.conc))];
const inst = (b, x, c, l, k, f = () => true) => med(raw.filter((r) => r.server === `${b}_${x}` && r.conc === c && r.label === l && f(r)).map((r) => r[k]));
const build = (b, c, l, k, f) => med(X.map((x) => inst(b, x, c, l, k, f)));
const pct = (a, b) => +(a / b * 100).toFixed(1);
// permutation exacte sur les 10 valeurs d'instance (5 + 5) : p bilatéral de la différence des médianes
const perm = (a, b) => { const all = [...a, ...b], obs = Math.abs(med(a) - med(b)); let n = 0, t = 0; const idx = [...Array(10).keys()];
  const rec = (start, pick) => { if (pick.length === 5) { const A = pick.map((i) => all[i]), Bb = idx.filter((i) => !pick.includes(i)).map((i) => all[i]); t++; if (Math.abs(med(A) - med(Bb)) >= obs - 1e-9) n++; return; } for (let i = start; i < 10; i++) rec(i + 1, [...pick, i]); };
  rec(0, []); return +(n / t).toFixed(3); };
const out = { points: raw.length, errors: raw.reduce((a, r) => a + r.err + r.non200, 0), rounds: Math.max(...raw.map((r) => r.round)), rows: [] };
console.log(`== Investigation /compte : ${raw.length} points, ${out.rounds} tours, erreurs ${out.errors}`);
for (const l of labels) for (const c of concs) {
  const base = build("BASE", c, l, "reqPerSec");
  console.log(`\n${l} à ${c} connexions (débit médian req/s ; % de BASE ; p95 % de BASE ; valeurs par instance ; p de permutation contre BASE ; moitiés 1-5 / 6-10 en % de BASE)`);
  for (const b of B) {
    const v = X.map((x) => inst(b, x, c, l, "reqPerSec")), vb = X.map((x) => inst("BASE", x, c, l, "reqPerSec"));
    const h1 = pct(build(b, c, l, "reqPerSec", (r) => r.round <= 5), build("BASE", c, l, "reqPerSec", (r) => r.round <= 5));
    const h2 = pct(build(b, c, l, "reqPerSec", (r) => r.round > 5), build("BASE", c, l, "reqPerSec", (r) => r.round > 5));
    const row = { l, c, b, rps: build(b, c, l, "reqPerSec"), tp: pct(build(b, c, l, "reqPerSec"), base), p95: pct(build(b, c, l, "p95"), build("BASE", c, l, "p95")), inst: v, p: b === "BASE" ? null : perm(v, vb), h1, h2,
      cpu: +med(raw.filter((r) => r.server.startsWith(b + "_") && r.conc === c && r.label === l).map((r) => r.server_cpu_ms_per_req)).toFixed(3) };
    out.rows.push(row);
    console.log("  ", b.padEnd(5), `${row.rps}`.padStart(7), `${row.tp}%`.padStart(7), `p95 ${row.p95}%`.padEnd(11), v.map((x) => Math.round(x)).join(" ").padEnd(24), row.p == null ? "" : `p=${row.p}`.padEnd(8), `${h1}% / ${h2}%`, `cpu ${row.cpu} ms/req`);
  }
}
fs.writeFileSync("data/analyse.json", JSON.stringify(out, null, 1));
