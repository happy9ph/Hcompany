// Garde-fous M3 (étape 1). Ces tests ne modifient rien : ils détectent des dépendances ou des routes qui ne devraient pas exister.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const SRC = path.join(root, "src");
const walk = (dir, out = []) => {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (/\.(jsx?|mjs)$/.test(e.name)) out.push(p);
  }
  return out;
};
const rel = (p) => path.relative(SRC, p).split(path.sep).join("/");

// D-09 : seules les 4 routes d'aperçu dépendent du système générique. Toute autre dépendance est une régression à signaler.
const PREVIEW_PAGES = [
  "app/(legacy)/(console)/dashboard/page.jsx",
  "app/(legacy)/(site)/settings/page.jsx",
  "app/(legacy)/(auth)/nouveau-mot-de-passe/page.jsx",
  "app/(legacy)/(auth)/oauth-callback/page.jsx",
];
describe("D-09 — dépendances du système générique (PageRenderer / page-specs)", () => {
  const files = walk(SRC);
  it("seules les 4 routes d'aperçu importent PageRenderer", () => {
    const users = files.filter((f) => /PageRenderer/.test(fs.readFileSync(f, "utf8")) && !rel(f).endsWith("components/PageRenderer.jsx")).map(rel).sort();
    expect(users).toEqual([...PREVIEW_PAGES].sort());
  });
  it("le code porté depuis Vite (src/port) n'importe rien du système générique", () => {
    const bad = files.filter((f) => rel(f).startsWith("port/") && /(components\/(templates|shells|PageRenderer|AccessGate)|lib\/page-specs|lib\/mock)/.test(fs.readFileSync(f, "utf8"))).map(rel);
    expect(bad).toEqual([]);
  });
  it("page-specs.js n'est importé que par PageRenderer", () => {
    const users = files.filter((f) => /page-specs/.test(fs.readFileSync(f, "utf8")) && !rel(f).endsWith("lib/page-specs.js")).map(rel);
    expect(users).toEqual(["components/PageRenderer.jsx"]);
  });
});

// D-10 : les routes techniques temporaires existent encore (suppression non autorisée à ce stade). Le test de non-réapparition
// sera activé à l'étape 9, après suppression validée : il suffira de passer TEMP_ROUTES_REMOVED à true.
const TEMP_ROUTES_REMOVED = false;
const TEMP_DIRS = ["m1-check", "m2-check"];
describe("D-10 — routes techniques temporaires", () => {
  const app = path.join(SRC, "app/(legacy)"); // M3-P2-M1 : routes historiques dans (legacy)
  it("état courant : les routes temporaires identifiées sont les seules routes techniques", () => {
    const technical = fs.readdirSync(app, { withFileTypes: true }).filter((e) => e.isDirectory() && /^m\d+-check/.test(e.name)).map((e) => e.name).sort();
    expect(technical).toEqual(TEMP_ROUTES_REMOVED ? [] : TEMP_DIRS);
  });
  it("aucun code métier n'importe les pages techniques", () => {
    const users = walk(SRC).filter((f) => !/^app\/\(legacy\)\/(m1-check|m2-check)\//.test(rel(f)) && /["'`]\/?(m1|m2)-check/.test(fs.readFileSync(f, "utf8"))).map(rel).sort();
    // /page.jsx (M1) et m2-check/page.jsx pointent vers les autres pages techniques ; rien d'autre ne doit le faire.
    expect(users).toEqual(["app/(legacy)/page.jsx"]);
  });
});

// D-07 / M3 : aucun accès réseau applicatif dans la couche portée (adaptateurs).
describe("Phase 1 — pas d'accès réseau dans les adaptateurs du port", () => {
  it("aucun fetch / XMLHttpRequest / WebSocket / sendBeacon dans src/port", () => {
    const bad = walk(path.join(SRC, "port")).filter((f) => /\b(fetch\(|XMLHttpRequest|new WebSocket|sendBeacon|EventSource)/.test(fs.readFileSync(f, "utf8"))).map(rel);
    expect(bad).toEqual([]);
  });
  it("l'adaptateur api.js n'envoie aucune requête (aucun import réseau, promesses rejetées « non branché »)", () => {
    const src = fs.readFileSync(path.join(SRC, "port/lib/api.js"), "utf8");
    expect(src).not.toMatch(/fetch\(|XMLHttpRequest|axios/);
    expect(src).toMatch(/NetworkError/);
  });
});
