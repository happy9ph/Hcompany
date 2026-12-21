// Étape 2 (M3 Phase 1) : mentions des aperçus de conception (D-07). Tests statiques ; la vérification en navigateur est dans scripts/verify-previews.mjs.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const SRC = path.join(process.cwd(), "src");
const PREVIEW_PAGES = [
  "app/(legacy)/(console)/dashboard/page.jsx",
  "app/(legacy)/(site)/settings/page.jsx",
  "app/(legacy)/(auth)/nouveau-mot-de-passe/page.jsx",
  "app/(legacy)/(auth)/oauth-callback/page.jsx",
];

// D-07 : les 4 aperçus portent la mention « Aperçu de conception — données fictives » (ou la formulation prévue par le projet).
describe("D-07 — mentions des aperçus de conception", () => {
  const read = (p) => fs.readFileSync(path.join(SRC, p), "utf8");
  it("PageRenderer affiche « Aperçu de conception » et « Données fictives » pour les pages non publiques", () => {
    const s = read("components/PageRenderer.jsx");
    expect(s).toMatch(/Aperçu de conception/);
    expect(s).toMatch(/Données fictives/);
  });
  it("les variantes d'authentification (mot de passe, OAuth) portent « Aperçu de conception — données fictives »", () => {
    const s = read("components/templates/Auth.jsx");
    expect((s.match(/Aperçu de conception — données fictives/g) || []).length).toBeGreaterThanOrEqual(3);
  });
  it("lot 2 : les 4 anciennes routes d'aperçu servent la vraie page Vite portée (plus aucun aperçu à données fictives)", () => {
    const PORT = { "app/(legacy)/(console)/dashboard/page.jsx": "@/port/pages/PartnerDashboard.jsx", "app/(legacy)/(site)/settings/page.jsx": "@/port/pages/Settings.jsx",
      "app/(legacy)/(auth)/nouveau-mot-de-passe/page.jsx": "@/port/pages/auth/NewPassword.jsx", "app/(legacy)/(auth)/oauth-callback/page.jsx": "@/port/pages/auth/OAuthCallback.jsx" };
    for (const p of PREVIEW_PAGES) { expect(read(p), p).not.toMatch(/PageRenderer/); expect(read(p), p).toContain(`from "${PORT[p]}"`); }
  });
});
