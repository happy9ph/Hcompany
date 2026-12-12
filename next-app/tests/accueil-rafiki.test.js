// Accueil /app aligné sur Rafiki : règles du handoff du 12/12/2026 et consignes du propriétaire.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { ALL_ORDER, COPY, HOME_GRID, SERVICES } from "../src/components/accueil/services.js";

const dir = path.join(process.cwd(), "src/components/accueil");
const sources = fs.readdirSync(dir).map((f) => fs.readFileSync(path.join(dir, f), "utf8")).join("\n");

describe("accueil /app (design Rafiki)", () => {
  it("grille : H-Food, H-Shopping, H-Colis, H-Money, H-Transport dans cet ordre", () => {
    expect(HOME_GRID.map((t) => t.key)).toEqual(["food", "shopping", "colis", "money", "transport"]);
    expect(HOME_GRID.map((t) => t.size)).toEqual(["big", "medium", "medium", "compact", "compact"]);
  });
  it("« Tous les services » : les 8 services, ordre de l'app", () => {
    expect(ALL_ORDER).toEqual(["money", "food", "colis", "shopping", "learning", "transport", "lodging", "services"]);
    expect(new Set(ALL_ORDER)).toEqual(new Set(Object.keys(SERVICES)));
  });
  it("un service « Bientôt » n'a aucun lien ; un service disponible en a un", () => {
    for (const [k, sv] of Object.entries(SERVICES)) {
      if (sv.status === "soon") expect(sv.to, k).toBeNull();
      else expect(sv.to, k).toMatch(/^\//);
    }
    expect(["transport", "lodging", "services"].every((k) => SERVICES[k].status === "soon")).toBe(true);
  });
  it("chaque visuel existe dans public/images/services", () => {
    for (const sv of Object.values(SERVICES)) expect(fs.existsSync(path.join(process.cwd(), "public/images/services", `${sv.img}.png`)), sv.img).toBe(true);
  });
  it("aucun emoji dans les textes ni le code de la page (consigne du propriétaire)", () => {
    expect(/\p{Extended_Pictographic}/u.test(sources)).toBe(false);
    expect(/\p{Extended_Pictographic}/u.test(JSON.stringify(COPY.fr) + JSON.stringify(COPY.en))).toBe(false);
  });
  it("pas de bannière « Bientôt chez Rafiki » (réservée à l'app)", () => {
    expect(sources).not.toMatch(/Bientôt chez Rafiki|coiffure/i);
  });
});
