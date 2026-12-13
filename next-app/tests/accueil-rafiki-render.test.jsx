// Accueil /app (design Rafiki) : rendu des sections selon les vraies données de l'API (masquées sans données).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";

const data = { promos: [], resto: null, shop: null };
vi.mock("@/port/lib/api.js", () => ({
  api: {
    promos: { serve: () => (data.promos ? Promise.resolve(data.promos) : Promise.reject(new Error("off"))), clicked: () => Promise.resolve() },
    resto: { home: () => (data.resto ? Promise.resolve(data.resto) : Promise.reject(new Error("off"))) },
    shop: { home: () => (data.shop ? Promise.resolve(data.shop) : Promise.reject(new Error("off"))) },
  },
  uploadUrl: (p) => (p ? `/uploads/${p}` : null),
}));
vi.mock("@/port/router.jsx", () => ({
  Link: ({ to, children, ...rest }) => <a href={to} {...rest}>{children}</a>,
  useOutletContext: () => ({ first: "" }),
}));
vi.mock("@/port/context/LanguageContext.jsx", () => ({ useLanguage: () => ({ lang: "fr" }) }));
vi.mock("@/port/context/ThemeContext.jsx", () => ({ useTheme: () => ({ effective: "light" }) }));
vi.mock("@/port/components/ui/HeadManager.jsx", () => ({ usePageMeta: () => {} }));
vi.mock("next/image", () => ({ default: ({ priority, fill, ...p }) => <img {...p} /> })); // eslint-disable-line no-unused-vars

const { default: AccueilRafiki } = await import("../src/components/accueil/AccueilRafiki.jsx");

const promo = (id) => ({ id, title: `Promo ${id}`, link: "/shopping", cta_label: "Voir", sponsored: id === 1 });
const resto = (id) => ({ id, slug: `r${id}`, name: `Resto ${id}`, image: `r${id}.jpg` });

describe("accueil /app : sections pilotées par les données", () => {
  beforeEach(() => { data.promos = []; data.resto = null; data.shop = null; });

  it("sans données : seule la grille des services s'affiche", async () => {
    data.promos = null;
    render(<AccueilRafiki />);
    expect(screen.getByRole("heading", { level: 1, name: /^(Bonjour|Bonsoir)$/ })).toBeTruthy();
    expect(screen.getByRole("link", { name: "H-Food, Restaurants et commandes" }).getAttribute("href")).toBe("/restaurant");
    expect(screen.getByRole("link", { name: "H-Transport, Voyages en bus, Bientôt disponible" }).getAttribute("aria-disabled")).toBe("true");
    expect(screen.getByRole("link", { name: "H-Learning, Formations Hcompany" }).getAttribute("href")).toBe("/formations");
    expect(screen.getByText("5 disponibles")).toBeTruthy();
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByText("À la une")).toBeNull();
    expect(screen.queryByText("Une petite faim ?")).toBeNull();
    expect(screen.queryByText("Voir la boutique")).toBeNull();
  });

  it("avec données : À la une (3 premières annonces), fil mêlé, bande boutique", async () => {
    data.promos = [1, 2, 3, 4].map(promo);
    data.resto = { featured: [1, 2, 3, 4, 5].map(resto).concat([{ id: 9, slug: "x", name: "Sans photo" }]) };
    data.shop = { shops: [{ id: 7, slug: "kiosque", name: "Kiosque Lusaka", city: "Lusaka" }], featured: [{ id: 70, title: "Panier", image: "p.jpg", shop: { id: 7 } }], best_sellers: [], newest: [{ id: 71, title: "Sans photo", shop: { id: 7 } }] };
    render(<AccueilRafiki />);
    const featured = await screen.findByRole("region", { name: "À la une" });
    expect(within(featured).getAllByRole("link").map((a) => a.textContent)).toEqual([expect.stringContaining("Promo 1"), expect.stringContaining("Promo 2"), expect.stringContaining("Promo 3")]);
    expect(within(featured).getByText("Sponsorisé")).toBeTruthy();
    const feed = await screen.findByRole("region", { name: "Une petite faim ?" });
    const items = within(feed).getAllByRole("link").map((a) => a.textContent);
    expect(items).toEqual(["Resto 1", "Resto 2", "Resto 3", expect.stringContaining("Promo 4"), "Resto 4", "Resto 5"]);
    const band = await screen.findByRole("region", { name: "Kiosque Lusaka" });
    expect(within(band).getByRole("link", { name: /Voir la boutique/ }).getAttribute("href")).toBe("/shopping/boutique/kiosque");
    expect(within(band).getAllByRole("link").map((a) => a.getAttribute("href"))).toEqual(["/shopping/boutique/kiosque", "/shopping/produit/70"]);
  });
});
