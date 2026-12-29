import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LanguageProvider } from "../context/LanguageContext.jsx";
import { foodCart } from "../lib/foodCart.js";
import { RESTO_UI } from "../i18n/restoUi.js";

vi.mock("../components/layout/NavBar.jsx", () => ({ default: () => null }));
vi.mock("../lib/api.js", () => ({ api: { resto: { quote: vi.fn() } }, default: {} }));
vi.mock("../components/layout/Footer.jsx", () => ({ default: () => null }));
import { OtherVendorDialog } from "../components/restaurant/Shared.jsx";
import { api } from "../lib/api.js";

const c = RESTO_UI.en.cart; // langue par défaut de jsdom
const view = () => render(<MemoryRouter initialEntries={["/restaurant/plats"]}><LanguageProvider><Routes><Route path="/restaurant/panier" element={<p>page panier</p>} /><Route path="*" element={<OtherVendorDialog />} /></Routes></LanguageProvider></MemoryRouter>);
const conflict = () => act(() => { foodCart.add({ rid: 1, iid: 5, vname: "Chez Mama" }); foodCart.add({ rid: 2, iid: 6, vname: "Grace" }); });

describe("plat d'un autre vendeur", () => {
  beforeEach(() => { foodCart._reset(); });
  it("nomme le vendeur du panier et mène au panier sans rien changer", () => {
    view(); expect(screen.queryByRole("alertdialog")).toBeNull();
    conflict();
    expect(screen.getByRole("alertdialog", { name: c.other.title })).toHaveTextContent("Chez Mama");
    fireEvent.click(screen.getByText(c.other.view));
    expect(screen.getByText("page panier")).toBeInTheDocument();
    expect(foodCart.getState().lines.map((l) => l.rid)).toEqual([1]);
  });
  it("retour sur le site (nom inconnu) : le serveur donne le nom du vendeur, le message reste ouvert", async () => {
    api.resto.quote.mockResolvedValue({ vendors: [{ restaurant_id: 1, name: "Chez Mama", slug: "m", lines: [{ item_id: 5, name: "Nshima", unit_price: 10 }] }] });
    view(); act(() => { foodCart.add({ rid: 1, iid: 5 }); foodCart.add({ rid: 2, iid: 6 }); });
    expect(await screen.findByText(/dishes from Chez Mama/)).toBeInTheDocument();
    expect(api.resto.quote).toHaveBeenCalledTimes(1);
  });
  it("vider le panier ferme le message et débloque l'autre vendeur ; Échap ferme sans vider", () => {
    view(); conflict();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).toBeNull(); expect(foodCart.getState().lines).toHaveLength(1);
    act(() => { foodCart.add({ rid: 2, iid: 6, vname: "Grace" }); });
    fireEvent.click(screen.getByText(c.clear));
    expect(screen.queryByRole("alertdialog")).toBeNull(); expect(foodCart.getState().lines).toEqual([]);
    expect(foodCart.add({ rid: 2, iid: 6 })).toBe(true);
  });
});
