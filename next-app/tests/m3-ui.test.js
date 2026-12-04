import { describe, it, expect } from "vitest";
import { ROUTES } from "../src/lib/routes-manifest.js";
import { SPECS } from "../src/lib/page-specs.js";
import { SERVICES, MODULE_SERVICE } from "../src/lib/services.js";
import { DATA } from "../src/lib/mock.js";
import { SITE_NAV, APP_NAV, CONSOLE_NAV } from "../src/lib/nav.js";

// Les pages du groupe « home » sont portées depuis Vite (src/port) et n'ont pas de spécification générique.
const pages = ROUTES.filter((r) => r.kind === "page" && r.layout && r.layout !== "home" && r.layout !== "port");
const known = ROUTES.map((r) => r.vite);
// /shopping/produit/{id} → motif de route Vite /shopping/produit/:id
const resolves = (href) => {
  const clean = href.split("#")[0].split("?")[0];
  const segs = clean.split("/").filter(Boolean);
  return known.some((k) => { const ks = k.split("/").filter(Boolean); return ks.length === segs.length && ks.every((s, i) => s.startsWith(":") || s === segs[i]); });
};
const hrefsOf = (spec) => [
  ...(spec.breadcrumb ?? []).map((b) => b.href), spec.searchHref, spec.action?.href, ...(spec.actions ?? []).map((a) => a.href),
  spec.itemHref?.replace("{id}", "x1"), spec.detailHref?.replace("{id}", "x1"),
].filter(Boolean);

describe("M3 Phase 1 — interfaces", () => {
  it("chaque page du manifeste a une spécification de présentation", () => {
    const ids = new Set(pages.map((p) => p.vite));
    expect([...ids].filter((id) => !SPECS[id])).toEqual([]);
    // Les spécifications des routes portées depuis Vite sont conservées comme maquettes de secours (non routées).
    const ported = new Set(ROUTES.filter((r) => r.layout === "port").map((r) => r.vite));
    expect(Object.keys(SPECS).filter((id) => !ids.has(id) && !ported.has(id))).toEqual([]);
  });
  it("tous les liens des spécifications et des menus pointent vers une route existante", () => {
    const bad = [];
    for (const [id, s] of Object.entries(SPECS)) for (const h of hrefsOf(s)) if (!resolves(h)) bad.push(`${id} → ${h}`);
    for (const n of [...SITE_NAV, ...APP_NAV, ...CONSOLE_NAV]) if (!resolves(n.href)) bad.push(`nav → ${n.href}`);
    expect(bad).toEqual([]);
  });
  it("les liens générés par les listes fictives (ListView) existent aussi", () => {
    const bad = [];
    for (const [id, s] of Object.entries(SPECS)) if (s.detailHref) for (const it of DATA[s.dataset] ?? []) if (!resolves(s.detailHref.replace("{id}", it.id))) bad.push(`${id} → ${it.id}`);
    expect(bad).toEqual([]);
  });
  it("les gabarits référencés existent et les spécifications n'embarquent aucune fonction (sérialisables)", () => {
    const T = new Set(["hub", "search", "detail", "form", "list", "item", "dashboard", "auth", "appHome", "cart", "tracking", "legal", "map", "player", "empty"]);
    for (const [id, s] of Object.entries(SPECS)) {
      expect(T.has(s.t), id).toBe(true);
      expect(JSON.stringify(s), id).not.toContain("undefined");
      for (const v of Object.values(s)) expect(typeof v, id).not.toBe("function");
    }
  });
  it("les services ont une identité et les modules sont rattachés à un service connu", () => {
    for (const v of Object.values(MODULE_SERVICE)) expect(SERVICES[v], v).toBeTruthy();
    for (const s of Object.values(SERVICES)) expect(s.label && s.icon && s.tone).toBeTruthy();
  });
  it("aucun service n'est présenté comme fonctionnel en Phase 1 (hors marque)", () => {
    for (const s of Object.values(SERVICES)) if (s.key !== "brand") expect(s.ready, s.key).toBe(false);
  });
  it("toutes les icônes utilisées (spécifications, services, menus, données) sont dans le registre", async () => {
    const { ICONS } = await import("../src/components/ui/icons.js");
    const used = [];
    for (const [id, sp] of Object.entries(SPECS)) {
      used.push(...(sp.categories ?? []).map((c) => [id, c[0]]), ...(sp.how ?? []).map((c) => [id, c[0]]), ...(sp.features ?? []).map((c) => [id, c[0]]),
        ...(sp.stats ?? []).map((c) => [id, c[2]]), [id, sp.emptyIcon], [id, sp.action?.icon], ...(sp.actions ?? []).map((a) => [id, a.icon]));
    }
    for (const s of Object.values(SERVICES)) used.push([s.key, s.icon]);
    for (const n of [...SITE_NAV, ...APP_NAV, ...CONSOLE_NAV]) used.push([n.href, n.icon]);
    for (const [k, rows] of Object.entries(DATA)) if (Array.isArray(rows)) for (const r of rows) if (r.icon) used.push([k, r.icon]);
    expect(used.filter(([, n]) => n && !ICONS[n])).toEqual([]);
  });
});
