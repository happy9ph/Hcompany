import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import FoodOpsPanel from "../components/food/FoodOpsPanel.jsx";
import PromoPanel from "../components/app/PromoPanel.jsx";

const delivery = (over = {}) => ({
  code: "LV-1", order_code: "HS-1", status: "at_pickup", currency: "ZMW", fee: 30, rider_amount: 24, platform_amount: 6, pickup_attempts: 5, dropoff_attempts: 0, created_at: "2026-12-22T01:00:00",
  pickup: { name: "Mama Resto", area: "Kalundu", city: "Lusaka" }, dropoff: { zone: "Roma" }, rider: { id: 3, name: "Joseph", phone: "+260970000000", vehicle: "motorcycle", plate: "ABC" }, ...over,
});
const payment = (over = {}) => ({ id: "dep-1", purpose: "hfood_order", reference: "HS-1", status: "completed", amount: 130, currency: "ZMW", operator: "MTN_MOMO_ZMB", phone: "260763456789", sandbox: true, attention: "refund_due", reason: "", paid_amount: 130, paid_currency: "ZMW", provider_fee: null, created_at: "2026-12-22T01:00:00", ...over });
const mkApi = () => ({
  foodOps: {
    deliveries: vi.fn().mockResolvedValue({ deliveries: [delivery()] }), deliveryEvents: vi.fn().mockResolvedValue({ events: [{ to: "at_pickup", actor_role: "rider", note: "", at: "2026-12-22T01:00:00" }] }), deliveryAction: vi.fn().mockResolvedValue({}),
    riders: vi.fn().mockResolvedValue({ riders: [{ id: 3, display_name: "Joseph", status: "approved", vehicle: "motorcycle", plate: "ABC", city: "Lusaka", country: "ZM", phone: "+260970000000", email: "r@test.local" }] }), riderDecision: vi.fn().mockResolvedValue({}),
    payments: vi.fn().mockResolvedValue({ payments: [payment()], completed: [] }), paymentEvents: vi.fn().mockResolvedValue([]), closePayment: vi.fn().mockResolvedValue({}), reconcile: vi.fn().mockResolvedValue({ checked: 2 }),
  },
});
const withAuth = (f) => f("tk");

describe("Livraisons et paiements H-Food", () => {
  let api;
  beforeEach(() => { api = mkApi(); vi.spyOn(window, "confirm").mockReturnValue(true); });

  it("agent : lecture seule, sans paiement ni décision ni part Hcompany", async () => {
    render(<FoodOpsPanel mode="agent" withAuth={withAuth} api={api} />);
    await screen.findByText("HS-1");
    expect(screen.queryByRole("tab", { name: "Paiements" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Changer de livreur" })).toBeNull();
    expect(screen.queryByText(/Hcompany 6/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Journal" }));
    await screen.findByText(/Chez le vendeur \(livreur\)/);
    fireEvent.click(screen.getByRole("tab", { name: "Livreurs" }));
    await screen.findByText("r@test.local");
    expect(screen.queryByRole("button", { name: "Suspendre" })).toBeNull();
    expect(api.foodOps.payments).not.toHaveBeenCalled();
  });

  it("admin : le motif est obligatoire, seules les actions possibles sont proposées", async () => {
    render(<FoodOpsPanel mode="admin" withAuth={withAuth} api={api} />);
    const go = await screen.findByRole("button", { name: "Changer de livreur" });
    expect(go).toBeDisabled();
    expect(screen.getByRole("button", { name: "Débloquer les codes" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Confirmer la livraison" })).toBeNull();
    fireEvent.change(screen.getByLabelText("Motif"), { target: { value: "Livreur en panne" } });
    fireEvent.click(go);
    await waitFor(() => expect(api.foodOps.deliveryAction).toHaveBeenCalledWith("tk", "LV-1", "reassign", "Livreur en panne"));
  });

  it("admin : ouvre d'abord les paiements à traiter, et ne peut pas en valider un", async () => {
    render(<FoodOpsPanel mode="admin" withAuth={withAuth} api={api} />);
    fireEvent.click(await screen.findByRole("tab", { name: "Paiements" }));
    await screen.findByText("Remboursement à faire");
    expect(api.foodOps.payments).toHaveBeenLastCalledWith("tk", { attention: true });
    expect(screen.getByText(/non communiqués/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /Valider|Payé$/ })).toBeNull();
    fireEvent.change(screen.getByLabelText("Motif"), { target: { value: "Remboursé le 22/12" } });
    fireEvent.click(screen.getByRole("button", { name: "Classer l'anomalie" }));
    await waitFor(() => expect(api.foodOps.closePayment).toHaveBeenCalledWith("tk", "dep-1", "Remboursé le 22/12"));
  });

  it("serveur pas encore à jour : message clair au lieu d'une erreur technique", async () => {
    api.foodOps.deliveries.mockRejectedValue(Object.assign(new Error("Not Found"), { status: 404, data: { detail: "Not Found" } }));
    render(<FoodOpsPanel mode="agent" withAuth={withAuth} api={api} />);
    await screen.findByText(/ne propose pas encore cette fonction/);
  });
});

describe("Publicités : validation par l'admin", () => {
  const promo = (over) => ({ id: 1, title: "Menu", body: "Ce soir", link: "/restaurant/r/mama", placement: "any", owner_id: 9, owner: "Mama", impressions: 0, clicks: 0, price: 15, currency: "ZMW", status: "pending", state: "pending", ...over });
  const mk = (rows) => ({ promos: { admin: { list: vi.fn().mockResolvedValue(rows), decide: vi.fn().mockResolvedValue({}) } } });

  it("suspend avec un motif", async () => {
    const api = mk([promo({ status: "active", state: "active" })]);
    vi.spyOn(window, "prompt").mockReturnValue("Prix trompeur");
    render(<PromoPanel admin withAuth={withAuth} api={api} />);
    fireEvent.click(await screen.findByRole("button", { name: "Suspendre" }));
    await waitFor(() => expect(api.promos.admin.decide).toHaveBeenCalledWith("tk", 1, "suspended", "Prix trompeur"));
  });

  it("ne propose pas de valider une publicité non payée", async () => {
    render(<PromoPanel admin withAuth={withAuth} api={mk([promo({ status: "awaiting_payment", state: "awaiting_payment" })])} />);
    await screen.findByText("À payer");
    expect(screen.queryByRole("button", { name: "Valider" })).toBeNull();
  });
});
