// Le panneau de notifications doit rester entièrement dans l'écran, quelle que soit la place de la cloche dans la barre.
import { describe, it, expect } from "vitest";
import { panelPlacement } from "@/port/components/layout/NotificationBell.jsx";

const bell = (right) => ({ left: right - 36, right, bottom: 52 });

describe("panelPlacement", () => {
  it.each([[320, 208], [360, 248], [390, 278], [430, 318], [640, 314], [768, 442], [1280, 988]])("écran de %i px, cloche à %i px", (vw, right) => {
    const r = bell(right); const p = panelPlacement(r, vw, 740);
    const left = r.left + p.left;
    expect(left).toBeGreaterThanOrEqual(12);
    expect(left + p.width).toBeLessThanOrEqual(vw - 12);
  });
  it("occupe toute la largeur utile sur téléphone et reste aligné à la cloche sur ordinateur", () => {
    expect(panelPlacement(bell(278), 390, 740).width).toBe(366);
    const r = bell(988); const p = panelPlacement(r, 1280, 800);
    expect([p.width, r.left + p.left + p.width]).toEqual([320, 988]);
  });
  it("tient en hauteur sur un téléphone couché", () => {
    expect(52 + 10 + panelPlacement(bell(500), 740, 360).maxHeight).toBeLessThanOrEqual(348);
  });
});
