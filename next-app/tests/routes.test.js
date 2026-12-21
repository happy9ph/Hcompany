import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ROUTES } from "../src/lib/routes-manifest.js";
import { REDIRECTS } from "../next.config.mjs";
import { SITE_NAV, APP_NAV, FOOTER_NAV, CONSOLE_NAV } from "../src/lib/nav.js";
import { canAccess, homeFor } from "../src/lib/access.js";

const root = process.cwd();
const appDir = path.join(root, "src/app/(legacy)"); // M3-P2-M1 : les routes historiques vivent dans le groupe (legacy)
const GROUPS = { site: "(site)", auth: "(auth)", console: "(console)", app: "app", home: "(home)", port: "(port)" };

function pageFile(r) {
  let segs = r.vite.split("/").filter(Boolean).map((s) => s.replace(/^:(\w+)$/, "[$1]"));
  if (r.layout === "app") segs = segs.slice(1);
  return path.join(appDir, GROUPS[r.layout], ...segs, "page.jsx");
}
function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, out); else if (e.name === "page.jsx") out.push(p);
  }
  return out;
}
const pages = ROUTES.filter((r) => r.kind === "page");

describe("inventaire des routes (Vite → Next)", () => {
  it("reprend toutes les routes absolues de src/App.jsx", () => {
    const app = fs.readFileSync(path.join(root, "../src/App.jsx"), "utf8");
    const abs = [...app.matchAll(/<Route\s+path="(\/[^"]*|\*)"/g)].map((m) => m[1]);
    expect(abs.length).toBeGreaterThan(90);
    const known = new Set(ROUTES.map((r) => r.vite));
    expect(abs.filter((p) => !known.has(p))).toEqual([]);
    // enfants relatifs de /app
    const rel = [...app.matchAll(/<Route\s+path="([a-z][^"/]*)"/g)].map((m) => "/app/" + m[1]);
    expect(rel.length).toBe(5);
    expect(rel.filter((p) => !known.has(p))).toEqual([]);
  });
  it("n'a pas de doublon de route Vite", () => {
    const keys = ROUTES.map((r) => `${r.vite}|${r.kind}`);
    expect(new Set(keys).size).toBe(keys.length);
  });
  it("chaque page du manifeste a son fichier, et inversement", () => {
    const missing = pages.filter((r) => !fs.existsSync(pageFile(r))).map((r) => r.vite);
    expect(missing).toEqual([]);
    const expected = new Set(pages.map(pageFile));
    const allowed = new Set(["page.jsx", "m1-check/page.jsx", "m2-check/page.jsx", "m2-check/crash/page.jsx", "(port)/admin/apercu/page.jsx" /* aperçu de conception de la console admin (hors manifeste Vite) */].map((p) => path.join(appDir, p)));
    const orphans = walk(appDir).filter((f) => !expected.has(f) && !allowed.has(f));
    expect(orphans).toEqual([]);
  });
  it("chaque page appelle PageRenderer avec sa propre route", () => {
    for (const r of pages.filter((x) => x.layout !== "home" && x.layout !== "port")) {
      const src = fs.readFileSync(pageFile(r), "utf8");
      if (src.includes("@/port/")) continue; // page reprise de Vite (src/port)
      expect(src, r.vite).toContain(`id=${JSON.stringify(r.vite)}`);
    }
  });
  it("aucune page ne fait d'appel réseau ni n'utilise de stockage navigateur", () => {
    const dirs = ["ui", "templates", "layout", "shells"].flatMap((d) => fs.readdirSync(path.join(root, "src/components", d)).map((n) => path.join(root, "src/components", d, n)));
    const files = [...pages.map(pageFile), ...dirs, path.join(root, "src/components/PageRenderer.jsx"), path.join(root, "src/components/AccessGate.jsx"), path.join(root, "src/lib/page-specs.js"), path.join(root, "src/lib/mock.js")];
    for (const f of files) {
      const src = fs.readFileSync(f, "utf8").replace(/\/\/.*$/gm, "");
      expect(src, f).not.toMatch(/fetch\(|axios|XMLHttpRequest|localStorage|sessionStorage|api\/v1/);
    }
  });
  it("les redirections de next.config correspondent au manifeste", () => {
    const fromManifest = ROUTES.filter((r) => r.kind === "redirect").map((r) => [r.vite, r.next]).sort();
    const fromConfig = REDIRECTS.map((r) => [r.source, r.destination]).sort();
    expect(fromConfig).toEqual(fromManifest);
    expect(REDIRECTS.every((r) => r.permanent === false)).toBe(true);
  });
  it("les destinations de redirection sont des routes connues", () => {
    const known = ROUTES.filter((r) => r.kind === "page").map((r) => r.vite.replace(/:\w+/g, "X"));
    for (const r of REDIRECTS) {
      const dest = r.destination.split(/[?#]/)[0].replace(/:\w+/g, "X");
      expect(known, r.destination).toContain(dest);
    }
  });
  it("les routes statiques sont prioritaires sur les dynamiques voisines", () => {
    for (const p of ["/partenaires/h-learning", "/partenaires/u-study", "/formations/bouquets", "/formations/mon-bouquet", "/formations/inscription"]) {
      expect(ROUTES.some((r) => r.vite === p && r.kind === "page"), p).toBe(true);
    }
  });
  it("'/' est l'accueil du site ; les pages techniques restent identifiées comme temporaires", () => {
    expect(ROUTES.find((r) => r.vite === "/").kind).toBe("page"); // bascule 21 déc. 2026 : « / » = contenu de /infos
    expect(fs.readFileSync(path.join(appDir, "(home)/page.jsx"), "utf8")).toContain("InfosPage");
    for (const f of ["m1-check/page.jsx", "m2-check/page.jsx", "m2-check/crash/page.jsx", "(port)/admin/apercu/page.jsx" /* aperçu de conception de la console admin (hors manifeste Vite) */]) {
      expect(fs.readFileSync(path.join(appDir, f), "utf8"), f).toMatch(/TEMPORAIRE|temporaire/i);
    }
  });
});

describe("navigation", () => {
  it("tous les liens de navigation pointent vers une page du manifeste", () => {
    const known = new Set(pages.map((r) => r.vite));
    for (const n of [...SITE_NAV, ...APP_NAV, ...FOOTER_NAV, ...CONSOLE_NAV]) expect(known.has(n.href), n.href).toBe(true);
  });
});

describe("contrôle d'accès (structure, sans session ni backend)", () => {
  it("public : ouvert à tous", () => { expect(canAccess("public", null)).toBe(true); });
  it("sans session : tout le reste est refusé", () => {
    for (const a of ["private", "partner", "agent", "admin", "inconnu"]) expect(canAccess(a, null), a).toBe(false);
  });
  it("par rôle", () => {
    expect(canAccess("private", { role: "user" })).toBe(true);
    expect(canAccess("admin", { role: "user" })).toBe(false);
    expect(canAccess("admin", { role: "admin" })).toBe(true);
    expect(canAccess("agent", { role: "agent" })).toBe(true);
    expect(canAccess("agent", { role: "admin" })).toBe(true);
    expect(canAccess("partner", { role: "agent" })).toBe(false);
    expect(canAccess("partner", { role: "partner" })).toBe(true);
    expect(canAccess("inconnu", { role: "admin" })).toBe(false);
  });
  it("homeFor est celui de Vite, sauf le client : « / » au lieu de /app (bascule)", async () => {
    const vite = await import("../../src/lib/home.js");
    for (const u of [null, undefined, {}, { role: "admin" }, { role: "agent" }, { role: "partner" }, { role: "user" }]) {
      const v = vite.homeFor(u); expect(homeFor(u)).toBe(v === "/app" ? "/" : v);
    }
  });
  it("chaque route non publique déclare un niveau d'accès connu", () => {
    const ok = new Set(["public", "private", "partner", "agent", "admin"]);
    for (const r of ROUTES) expect(ok.has(r.access), r.vite).toBe(true);
    expect(ROUTES.find((r) => r.vite === "/admin").access).toBe("admin");
    expect(ROUTES.find((r) => r.vite === "/agent").access).toBe("agent");
    expect(ROUTES.find((r) => r.vite === "/dashboard").access).toBe("partner");
  });
});
