// Pré-production (bascule) : métadonnées publiques de Vite, indexation ouverte seulement avec HC_SITE_PUBLIC=1,
// routes techniques retirées (404) en production publique.
import { describe, it, expect, vi, afterEach } from "vitest";
import fs from "node:fs";
import path from "node:path";

const load = async (flag) => {
  vi.resetModules();
  if (flag === undefined) delete process.env.HC_SITE_PUBLIC; else process.env.HC_SITE_PUBLIC = flag;
  return import("../src/lib/site-metadata.js");
};
afterEach(() => { delete process.env.HC_SITE_PUBLIC; });

describe("Pré-production — métadonnées du site", () => {
  it("par défaut (aperçus, CI) : noindex, titre public de Vite, icônes et manifeste", async () => {
    const m = await load();
    expect(m.SITE_PUBLIC).toBe(false);
    expect(m.SITE_METADATA.robots).toEqual({ index: false, follow: false });
    expect(m.SITE_METADATA.title).toBe("H-Company — L'informatique qui relie le business");
    expect(m.SITE_METADATA.manifest).toBe("/site.webmanifest");
    expect(JSON.stringify(m.SITE_METADATA)).not.toMatch(/fondation|non destiné au public/i);
  });
  it("HC_SITE_PUBLIC=1 (production) : indexable, sinon toute autre valeur reste noindex", async () => {
    expect((await load("1")).SITE_METADATA.robots).toBeUndefined();
    expect((await load("true")).SITE_METADATA.robots).toEqual({ index: false, follow: false });
  });
  it("les icônes et le manifeste référencés existent dans public/", () => {
    for (const f of ["logo-icon.svg", "favicon-32.png", "favicon-16.png", "favicon.ico", "apple-touch-icon.png", "site.webmanifest", "icon-192.png", "icon-512.png"]) {
      expect(fs.existsSync(path.join(__dirname, "..", "public", f)), f).toBe(true);
    }
  });
  it("les 3 layouts racine utilisent SITE_METADATA, et les routes techniques font 404 en production publique", () => {
    const app = path.join(__dirname, "..", "src", "app");
    for (const l of ["fr/layout.jsx", "en/layout.jsx", "(legacy)/layout.jsx"]) {
      expect(fs.readFileSync(path.join(app, l), "utf8")).toMatch(/export const metadata = SITE_METADATA/);
    }
    for (const p of ["(legacy)/m1-check/page.jsx", "(legacy)/m2-check/page.jsx", "(legacy)/m2-check/crash/page.jsx", "(legacy)/(port)/admin/apercu/page.jsx"]) {
      expect(fs.readFileSync(path.join(app, p), "utf8"), p).toMatch(/if \(SITE_PUBLIC\) notFound\(\);/);
    }
  });
});
