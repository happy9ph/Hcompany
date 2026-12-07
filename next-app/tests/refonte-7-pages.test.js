// Refonte ciblée de sept pages (déc. 2026) : garde-fous de périmètre et d'isolation.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { REDESIGNED_H_SLUGS } from "../src/components/h-services/redesigned.js";
import { H_SLUGS, PARTNER_SLUGS, SERVICE_SLUGS } from "../src/lib/migrated-routes.js";
import { KEY_BY_SLUG } from "../src/port/data/hServicePages.js";

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

describe("refonte 7 pages — périmètre", () => {
  it("seuls transport-bus (+ alias bus), logement, learning et translate passent par la refonte", () => {
    expect([...REDESIGNED_H_SLUGS].sort()).toEqual(["bus", "learning", "logement", "translate", "transport-bus"]);
    for (const slug of REDESIGNED_H_SLUGS) expect(H_SLUGS).toContain(slug);
    const keys = new Set(REDESIGNED_H_SLUGS.map((s) => KEY_BY_SLUG[s]));
    expect([...keys].sort()).toEqual(["h_learning", "h_logement", "h_translate", "h_transport_bus"]);
    // Les cinq autres services (et leurs alias) gardent la page du port.
    for (const slug of H_SLUGS.filter((s) => !REDESIGNED_H_SLUGS.includes(s))) expect(["h_learning", "h_logement", "h_transport_bus", "h_translate"]).not.toContain(KEY_BY_SLUG[slug]);
  });

  it("les routes historiques aiguillent vers la refonte et gardent le port pour le reste", () => {
    const h = read("src/app/(legacy)/(port)/h/[slug]/page.jsx");
    expect(h).toMatch(/@\/port\/pages\/HServicePage\.jsx/);
    expect(h).toMatch(/isRedesignedHSlug\(slug\) \? <HServiceRedesign slug=\{slug\} \/> : <Page \/>/);
    const p = read("src/app/(legacy)/(port)/partenaires/[slug]/page.jsx");
    expect(p).toMatch(/\["lukondo", "confismila"\]/);
    expect(p).toMatch(/@\/port\/pages\/PartnerDetail\.jsx/);
    expect(PARTNER_SLUGS).toEqual(["lukondo", "confismila"]);
    expect(read("src/app/(legacy)/(port)/services/[slug]/page.jsx")).toMatch(/@\/components\/services-expertise\/ServicePage\.jsx/);
    expect(SERVICE_SLUGS).toHaveLength(5);
  });

  it("les pages /fr et /en réexportent toujours les routes historiques, sans changement de mode de rendu", () => {
    for (const lang of ["fr", "en"]) for (const r of ["h/[slug]", "partenaires/[slug]", "services/[slug]"]) {
      const f = read(`src/app/${lang}/(port)/${r}/page.jsx`);
      expect(f).toMatch(/export \{ default, metadata \} from "@\/app\/\(legacy\)\//);
      expect(f).toMatch(/export const dynamicParams = false;/);
    }
  });

  it("les nouveaux composants ne modifient pas le port et n'utilisent que des styles locaux", () => {
    const css = read("src/components/redesign/redesign.module.css");
    expect(css).not.toMatch(/:global|^\s*(html|body|:root)\b/m);
    for (const d of ["h-services", "partenaires", "services-expertise", "redesign"]) {
      for (const f of fs.readdirSync(path.join(root, "src/components", d))) {
        const src = read(`src/components/${d}/${f}`);
        // Aucun appel réseau propre ni image hors des trois photos existantes.
        expect(src, f).not.toMatch(/\bfetch\(|axios/);
        for (const m of src.matchAll(/\/images\/([\w./-]+)/g)) expect(["interpretation.jpg", "services/"]).toContain(m[1].startsWith("services/") ? "services/" : m[1]);
      }
    }
  });
});
