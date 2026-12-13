// Tuile « Places » du tableau de bord H-Learning : members_count (sans le titulaire) + 1,
// aucune donnée d'un autre membre montrée à un simple membre.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { LanguageProvider } from "../context/LanguageContext.jsx";

vi.mock("../lib/api.js", () => ({ api: { learning: { mySubscription: vi.fn(), addMember: vi.fn(), removeMember: vi.fn() } } }));
vi.mock("../context/Usercontext.jsx", () => ({ useUser: () => ({ withAuth: (f) => f("tk") }) }));
vi.mock("../context/ToastContext.jsx", () => ({ useToast: () => ({ success() {}, error() {} }) }));
import { LearningInline } from "../components/dashboard/ModulesTab.jsx";
import { api } from "../lib/api.js";

const base = { id: 7, plan_code: "equipe", plan_name: "Équipe", org_name: "ACME", seats: 5, days_left: 20, status: "active" };
const show = async (active) => {
  api.learning.mySubscription.mockResolvedValue({ active, history: [] });
  render(<MemoryRouter><LanguageProvider><LearningInline /></LanguageProvider></MemoryRouter>);
  return (await screen.findByTestId("learning-seats")).textContent;
};

describe("Tuile Places (H-Learning)", () => {
  beforeEach(() => { document.cookie = "hc_lang=fr; Path=/"; vi.clearAllMocks(); });

  it("titulaire : members_count + 1, liste des membres visible", async () => {
    const seats = await show({ ...base, is_owner: true, members_count: 2, members: [{ id: 1, email: "a@acme.io" }, { id: 2, email: "b@acme.io" }] });
    expect(seats).toBe("3 / 5");
    expect(screen.getByText("a@acme.io")).toBeInTheDocument();
  });

  it("simple membre (réponse du backend corrigé) : nombre exact, aucun e-mail ni gestion", async () => {
    const seats = await show({ ...base, is_owner: false, members_count: 2, members: [], reference: null, amount_pivot: null, method: null });
    expect(seats).toBe("3 / 5");
    expect(screen.queryByText(/@/)).toBeNull();
    expect(screen.queryByText("Membres de l'équipe")).toBeNull();
    expect(screen.queryByRole("button", { name: /Ajouter/ })).toBeNull();
  });

  it("simple membre sans members_count : seul le total", async () => {
    expect(await show({ ...base, is_owner: false, members: [] })).toBe("5 places");
  });

  it("titulaire sans members_count : repli sur la liste", async () => {
    expect(await show({ ...base, is_owner: true, members: [{ id: 1, email: "a@acme.io" }] })).toBe("2 / 5");
  });

  it("bouquet individuel : 1 / 1", async () => {
    expect(await show({ ...base, plan_code: "individuel", plan_name: "Individuel", seats: 1, is_owner: true, members_count: 0, members: [] })).toBe("1 / 1");
  });
});
