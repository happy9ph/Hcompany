import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LanguageProvider } from "../context/LanguageContext.jsx";
import { RESTO_UI } from "../i18n/restoUi.js";
import { foodCart } from "../lib/foodCart.js";

vi.mock("../lib/api.js", () => ({ api: { resto: { quote: vi.fn(), checkout: vi.fn() } }, default: {} }));
vi.mock("../context/Usercontext.jsx", () => ({ useUser: () => ({ isAuthenticated: true, isLoading: false, withAuth: (f) => f("tk"), user: { name: "Neph", phone: "+260971000111" } }) }));
vi.mock("../context/ToastContext.jsx", () => ({ useToast: () => ({ success() {}, error() {} }) }));
vi.mock("../data/shop.js", () => ({ useShopMoney: () => ({ money: (n) => `K${n}` }), useLoad: () => ({}), errMessage: () => "erreur" }));
vi.mock("../components/ui/HeadManager.jsx", () => ({ usePageMeta: () => {} }));
vi.mock("../components/restaurant/Shared.jsx", async () => {
  const React = await import("react");
  const { RESTO_UI } = await import("../i18n/restoUi.js");
  const Pass = ({ children }) => React.createElement("div", null, children);
  return { default: Pass, EmptyState: ({ title }) => React.createElement("p", null, title), Card: Pass, Field: ({ children, label }) => React.createElement("label", null, label, children), inputCls: "", useRestoUi: () => RESTO_UI.fr };
});
import RestoCart from "../pages/resto/RestoCart.jsx";
import { api } from "../lib/api.js";

const Q = (over = {}) => ({ ok: true, items_total: 10, fees_known_total: 0, fees_pending: false, grand_total: 10, vendors: [{ restaurant_id: 1, name: "Chez A", slug: "a", ok: true, issues: [], lines: [{ item_id: 5, name: "Poulet", qty: 1, unit_price: 10, line_total: 10, available: true }], items_total: 10, fulfilment: "pickup", fee: 0, fee_pending: false, offers_delivery: false, zones: [], total_known: 10, ...over }] });
const view = () => render(<MemoryRouter><LanguageProvider><RestoCart /></LanguageProvider></MemoryRouter>);

describe("panier H-Food (un seul vendeur)", () => {
  beforeEach(() => { document.cookie = "hc_cart=; Max-Age=0; Path=/"; foodCart._reset(); vi.clearAllMocks(); });
  it("panier vide", () => { view(); expect(screen.getByText("Votre panier est vide.")).toBeInTheDocument(); });
  it("affiche le vendeur, le plat revalidé par le serveur et le total", async () => {
    foodCart.add({ rid: 1, iid: 5, price: 10 }, 1); foodCart.setOpt(1, { fulfilment: "pickup" });
    api.resto.quote.mockResolvedValue(Q());
    view();
    await waitFor(() => expect(screen.getByText("Poulet")).toBeInTheDocument());
    expect(screen.getByText("Chez A")).toBeInTheDocument();
    expect(api.resto.quote.mock.calls[0][0][0].lines[0]).toEqual({ item_id: 5, qty: 1, price: 10 });
  });
  it("plat indisponible : à retirer, commande bloquée", async () => {
    foodCart.add({ rid: 1, iid: 5 }, 1); foodCart.setOpt(1, { fulfilment: "pickup" });
    const q = Q({ ok: false, issues: [{ code: "item_unavailable", item_id: 5 }] }); q.vendors[0].lines[0].available = false;
    api.resto.quote.mockResolvedValue(q);
    view();
    await waitFor(() => expect(screen.getAllByText("Retirer").length).toBeGreaterThan(0));
    expect(await screen.findByRole("button", { name: /Passer la commande/ })).toBeDisabled();
  });
  it("changement de prix : bannière, commande bloquée jusqu'à acceptation", async () => {
    foodCart.add({ rid: 1, iid: 5, price: 8 }, 1); foodCart.setOpt(1, { fulfilment: "pickup" });
    api.resto.quote.mockResolvedValue(Q({ issues: [{ code: "price_changed", item_id: 5, name: "Poulet", old: 8, new: 10 }] }));
    view();
    await waitFor(() => expect(screen.getByText("Des prix ont changé")).toBeInTheDocument());
    expect(screen.getByRole("button", { name: /Passer la commande/ })).toBeDisabled();
    fireEvent.click(screen.getByText("Accepter les nouveaux prix"));
    await waitFor(() => expect(screen.getByRole("button", { name: /Passer la commande/ })).not.toBeDisabled());
  });
  it("sans mode de réception, ou livraison sans adresse/zone : commande bloquée avec explication (le devis ne le signale pas)", async () => {
    foodCart.add({ rid: 1, iid: 5, price: 10 }, 1);
    api.resto.quote.mockResolvedValue(Q({ offers_delivery: true, zones: ["Roma"], fulfilment: null }));
    view();
    await screen.findByText("Choisissez livraison ou retrait.");
    expect(await screen.findByRole("button", { name: /Passer la commande/ })).toBeDisabled();
    fireEvent.click(screen.getByLabelText("Livraison"));
    await screen.findByText("Indiquez votre adresse de livraison.");
    expect(screen.getByText("Choisissez votre zone.")).toBeInTheDocument();
    expect(await screen.findByRole("button", { name: /Passer la commande/ })).toBeDisabled();
  });
  it("livraison : dit précisément ce qui manque, puis la commande part une fois l'adresse remplie", async () => {
    foodCart.add({ rid: 2, iid: 6, price: 20 }, 1);
    api.resto.quote.mockResolvedValue(Q({ restaurant_id: 2, name: "Chez B", slug: "b", offers_delivery: true, zones: [], fulfilment: "delivery", fee_pending: true, lines: [{ item_id: 6, name: "Pizza", qty: 1, unit_price: 20, line_total: 20, available: true }] }));
    api.resto.checkout.mockResolvedValue({ code: "HF-XYZ" });
    view();
    await screen.findByText("Pour envoyer la commande, il manque :");
    fireEvent.click(screen.getByLabelText(/^Livraison/));
    expect(await screen.findByText(/Indiquez votre adresse de livraison/, { selector: "li" })).toBeInTheDocument();
    fireEvent.change(screen.getByPlaceholderText("Rue, quartier, repère"), { target: { value: "12 rue des Fleurs, Roma" } });
    const btn = await screen.findByRole("button", { name: /Passer la commande/ });
    await waitFor(() => expect(btn).not.toBeDisabled());
    fireEvent.click(btn);
    await waitFor(() => expect(api.resto.checkout).toHaveBeenCalled());
    expect(api.resto.checkout.mock.calls[0][1].vendors.map((v) => [v.restaurant_id, v.fulfilment])).toEqual([[2, "delivery"]]);
  });
  it("ancien panier à deux vendeurs : devis vendeur par vendeur, commande impossible avant d'en garder un seul", async () => {
    document.cookie = `hc_cart=${encodeURIComponent("1.5.1~2.6.1")}; Path=/`; foodCart.restore();
    api.resto.quote.mockImplementation(async ([v]) => Q({ restaurant_id: v.restaurant_id, name: `Chez ${v.restaurant_id}`, slug: `s${v.restaurant_id}`, lines: [{ item_id: v.lines[0].item_id, name: `Plat ${v.lines[0].item_id}`, qty: 1, unit_price: 10, line_total: 10, available: true }] }));
    view();
    expect(await screen.findByText(/Votre panier contient 2 vendeurs/)).toBeInTheDocument();
    await screen.findByText("Plat 5"); expect(screen.getByText("Plat 6")).toBeInTheDocument();
    expect(api.resto.quote.mock.calls.every(([vs]) => vs.length === 1)).toBe(true); // jamais de mélange envoyé au serveur
    expect(screen.queryByRole("button", { name: /Passer la commande/ })).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: "Garder ce vendeur" })[1]);
    expect(await screen.findByRole("button", { name: /Passer la commande/ })).toBeInTheDocument();
    expect(foodCart.getState().lines.map((l) => l.rid)).toEqual([2]); expect(screen.queryByText("Plat 5")).toBeNull();
  });
  it("checkout : clé d'idempotence, panier vidé au succès", async () => {
    foodCart.add({ rid: 1, iid: 5, price: 10 }, 1); foodCart.setOpt(1, { fulfilment: "pickup" });
    api.resto.quote.mockResolvedValue(Q()); api.resto.checkout.mockResolvedValue({ code: "HF-ABC" });
    view();
    const btn = await screen.findByRole("button", { name: /Passer la commande/ });
    await waitFor(() => expect(btn).not.toBeDisabled());
    fireEvent.click(btn);
    await waitFor(() => expect(api.resto.checkout).toHaveBeenCalled());
    const [tk, body, key] = api.resto.checkout.mock.calls[0];
    expect(tk).toBe("tk"); expect(key).toMatch(/^[A-Za-z0-9_-]{8,64}$/); expect(body.vendors[0].lines[0]).toEqual({ item_id: 5, qty: 1, price: 10 }); expect(body).not.toHaveProperty("grand_total");
    await waitFor(() => expect(foodCart.getState().lines.length).toBe(0));
  });
  it("frais, total et devise viennent du serveur, sans conversion ni détail des frais ; la livraison se paie à part", async () => {
    foodCart.add({ rid: 1, iid: 5, price: 6 }, 1); foodCart.setOpt(1, { fulfilment: "delivery", address: "12 avenue du Port" });
    api.resto.quote.mockResolvedValue({ ...Q({ offers_delivery: true, zones: [], fulfilment: "delivery", fee_pending: true, fee: null }), items_total: 6, service_fee: 0.96, grand_total: 6.96, currency: "USD", payment: "online", fees_pending: true });
    api.resto.checkout.mockResolvedValue({ code: "HF-USD" });
    const { container } = view();
    await screen.findByText("Total à payer");
    const box = container.querySelector("[data-order-totals]").textContent;
    expect(box.replace(/(\d)\.(\d)/g, "$1,$2")).toBe("Sous-total des produits$ 6Frais Hcompany$ 0,96Total à payer$ 6,96Les frais de livraison ne sont pas inclus dans ce paiement. Ils seront convenus avec le vendeur et payés séparément lors de la livraison.");
    expect(screen.getByText(/Le total se règle en ligne/)).toBeInTheDocument();
    const btn = screen.getByRole("button", { name: /Passer la commande/ });
    await waitFor(() => expect(btn).not.toBeDisabled());
    fireEvent.click(btn);
    await waitFor(() => expect(api.resto.checkout).toHaveBeenCalled());
    const body = api.resto.checkout.mock.calls[0][1];
    expect(body.expected_total).toBe(6.96); expect(body).not.toHaveProperty("service_fee"); // le montant vu sert de contrôle, jamais de prix
  });
  it("paiement en ligne fermé : aucun Frais Hcompany annoncé, règlement direct au vendeur", async () => {
    foodCart.add({ rid: 1, iid: 5, price: 10 }, 1); foodCart.setOpt(1, { fulfilment: "pickup" });
    api.resto.quote.mockResolvedValue({ ...Q(), service_fee: null, currency: "ZMW", payment: "manual" });
    view();
    await screen.findByText("Total à payer");
    expect(screen.queryByText("Frais Hcompany")).toBeNull();
    expect(screen.queryByText(/Les frais de livraison ne sont pas inclus/)).toBeNull(); // retrait
    expect(screen.getByText(/vous réglez directement le vendeur/)).toBeInTheDocument();
  });
});
