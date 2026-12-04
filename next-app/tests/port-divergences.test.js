// Garde-fou M3 (étape 1) : toute différence « de fond » entre le code porté (src/port) et la source Vite (../src) doit être
// enregistrée dans docs/m3/PORT_DIVERGENCES.md. Les différences mécaniques (directive "use client", imports du routeur,
// chargement dynamique des modules navigateur) sont tolérées. Vite n'est jamais modifié.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const PORT = path.join(process.cwd(), "src/port");
const VITE = path.join(process.cwd(), "..", "src");
const DOC = path.join(process.cwd(), "docs/m3/PORT_DIVERGENCES.md");

const MECHANICAL = [
  /^"use client";$/,
  /^import .*(react-router-dom|@\/port\/router\.jsx|next\/dynamic|next\/link)/,
  /^import \w+ from "(\.\.\/)+(three\/(Viewer3D|WalkView)|components\/app\/MapView|components\/restaurant\/TablePlan2D)\.jsx";$/,
  /^const \w+ = dynamic\(/,
];
const norm = (t) => t.split("\n").map((l) => l.trim()).filter((l) => l && !MECHANICAL.some((re) => re.test(l)));
const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p, o) : o.push(p); } return o; };

const files = walk(PORT).filter((f) => /\.(jsx?|css)$/.test(f)).map((f) => path.relative(PORT, f).split(path.sep).join("/"));
const hasVite = fs.existsSync(VITE);
const added = files.filter((r) => hasVite && !fs.existsSync(path.join(VITE, r))).sort();
const changed = files.filter((r) => hasVite && fs.existsSync(path.join(VITE, r)) && norm(fs.readFileSync(path.join(PORT, r), "utf8")).join("\n") !== norm(fs.readFileSync(path.join(VITE, r), "utf8")).join("\n")).sort();
const doc = fs.readFileSync(DOC, "utf8");

describe.skipIf(!hasVite)("registre des divergences port ↔ Vite", () => {
  it("le registre existe et nomme chaque fichier modifié sur le fond", () => {
    const missing = changed.filter((r) => !doc.includes("`" + r + "`"));
    expect(missing, "fichiers modifiés non enregistrés dans PORT_DIVERGENCES.md").toEqual([]);
  });
  it("le registre nomme chaque fichier ajouté (adaptateurs écrits à la main)", () => {
    const missing = added.filter((r) => !doc.includes("`" + r + "`"));
    expect(missing, "fichiers ajoutés non enregistrés dans PORT_DIVERGENCES.md").toEqual([]);
  });
  it("le registre ne cite pas de fichier qui n'existe plus ou qui n'a plus de divergence", () => {
    const listed = [...doc.matchAll(/^\| `([^`]+)` \|/gm)].map((m) => m[1]);
    const stale = listed.filter((r) => !changed.includes(r) && !added.includes(r));
    expect(stale).toEqual([]);
  });
});
