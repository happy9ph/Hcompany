// Refonte de /infos (déc. 2026) : garde-fous d'isolation et de continuité des liens.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const PAGE = read("src/components/infos/InfosPage.jsx");

describe("/infos — refonte isolée", () => {
  it("la page historique (legacy) rend le nouveau composant ; /fr et /en la réexportent toujours", () => {
    expect(read("src/app/(legacy)/(home)/infos/page.jsx")).toMatch(/@\/components\/infos\/InfosPage\.jsx/);
    for (const lang of ["fr", "en"]) expect(read(`src/app/${lang}/(home)/infos/page.jsx`).trim()).toBe('export { default, metadata } from "@/app/(legacy)/(home)/infos/page.jsx";');
  });

  it("chaque ancre /infos#… utilisée ailleurs dans le site existe dans la nouvelle page", () => {
    const walk = (d, o = []) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); e.isDirectory() ? walk(p, o) : /\.(jsx?|mjs)$/.test(e.name) && o.push(p); } return o; };
    const anchors = new Set();
    for (const f of walk(path.join(root, "src"))) for (const m of fs.readFileSync(f, "utf8").matchAll(/\/infos#([a-z-]+)/g)) if (m[1] !== "ancre") anchors.add(m[1]);
    expect(anchors.size).toBeGreaterThan(3);
    for (const a of anchors) expect(PAGE, `#${a}`).toMatch(new RegExp(`id="${a}"`));
  });

  it("les styles propres à la page restent locaux (module CSS, aucun sélecteur global)", () => {
    const css = read("src/components/infos/infos.module.css");
    expect(css).not.toMatch(/:global|^\s*(html|body|:root)\b/m);
    expect(PAGE).toMatch(/from "\.\/infos\.module\.css"/);
  });

  it("textes fr/en de la page : mêmes clés dans les deux langues", async () => {
    const { INFOS_COPY } = await import("../src/components/infos/copy.js");
    const keys = (o, p = "") => Object.entries(o).flatMap(([k, v]) => (v && typeof v === "object" && !Array.isArray(v) ? keys(v, `${p}${k}.`) : [`${p}${k}`]));
    expect(keys(INFOS_COPY.en).sort()).toEqual(keys(INFOS_COPY.fr).sort());
    expect(INFOS_COPY.en.nav.map(([id]) => id)).toEqual(INFOS_COPY.fr.nav.map(([id]) => id));
    for (const [id] of INFOS_COPY.fr.nav) expect(PAGE).toMatch(new RegExp(`id="${id}"`));
  });
});
