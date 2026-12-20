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
  it("lot 2 (20 déc. 2026) : plus aucune route n'importe PageRenderer (les 4 anciens aperçus sont les pages réelles de Vite)", () => {
    const users = files.filter((f) => /PageRenderer/.test(fs.readFileSync(f, "utf8")) && !rel(f).endsWith("components/PageRenderer.jsx")).map(rel).sort();
    expect(users).toEqual([]);
    for (const p of PREVIEW_PAGES) expect(fs.readFileSync(path.join(SRC, p), "utf8"), p).toMatch(/from "@\/port\/pages\//);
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

// D-07 / M3, révisé par la mission Auth Next / H-Money (autorisation du 12 déc. 2026) : un SEUL fichier du port peut parler au
// réseau (le client réel api.live.js, même origine), et seulement si le build l'active. Tout autre accès réseau reste interdit.
describe("Port — accès réseau limité au client API réel", () => {
  const LIVE = "port/lib/api.live.js";
  it("aucun fetch / XMLHttpRequest / WebSocket / sendBeacon dans src/port, hors api.live.js", () => {
    const bad = walk(path.join(SRC, "port")).filter((f) => rel(f) !== LIVE && /\b(fetch\(|XMLHttpRequest|new WebSocket|sendBeacon|EventSource)/.test(fs.readFileSync(f, "utf8"))).map(rel);
    expect(bad).toEqual([]);
  });
  it("l'adaptateur sans réseau existe toujours et reste le choix par défaut", () => {
    const stub = fs.readFileSync(path.join(SRC, "port/lib/api.stub.js"), "utf8");
    expect(stub).not.toMatch(/fetch\(|XMLHttpRequest|axios/);
    expect(stub).toMatch(/NetworkError/);
    const sel = fs.readFileSync(path.join(SRC, "port/lib/api.js"), "utf8");
    expect(sel).toMatch(/process\.env\.HC_API_LIVE === "1"/);
    expect(sel).not.toMatch(/fetch\(/);
  });
  it("le client réel n'utilise que la même origine (aucune URL absolue de backend)", () => {
    const src = fs.readFileSync(path.join(SRC, LIVE), "utf8");
    expect(src).toMatch(/export const BASE_URL = "";/);
    expect(src).not.toMatch(/https?:\/\/(?!localhost)[a-z0-9.-]+\.[a-z]{2,}/i);
    expect(src).not.toMatch(/onrender|pawapay|import\.meta/i);
  });
});
