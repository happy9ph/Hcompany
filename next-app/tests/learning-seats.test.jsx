// Copie Next.js de la tuile « Places » H-Learning : même règle que le site Vite.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";

vi.mock("@/port/router.jsx", () => ({ Link: ({ to, children, ...rest }) => <a href={to} {...rest}>{children}</a> }));
vi.mock("../src/port/lib/api.js", () => ({ api: { learning: { mySubscription: vi.fn(), addMember: vi.fn(), removeMember: vi.fn() } } }));
vi.mock("../src/port/context/Usercontext.jsx", () => ({ useUser: () => ({ withAuth: (f) => f("tk") }) }));
vi.mock("../src/port/context/ToastContext.jsx", () => ({ useToast: () => ({ success() {}, error() {} }) }));
vi.mock("../src/port/context/LanguageContext.jsx", () => ({ useLanguage: () => ({ lang: "fr" }) }));
import { LearningInline } from "../src/port/components/dashboard/ModulesTab.jsx";
import { api } from "../src/port/lib/api.js";
import { seatsLabel } from "../src/port/lib/learningSeats.js";

const base = { id: 7, plan_code: "equipe", plan_name: "Équipe", org_name: "ACME", seats: 5, status: "active" };
const show = async (active) => {
  api.learning.mySubscription.mockResolvedValue({ active, history: [] });
  render(<LearningInline />);
  return (await screen.findByTestId("learning-seats")).textContent;
};

describe("Tuile Places H-Learning (Next)", () => {
  beforeEach(() => vi.clearAllMocks());

  it("règle identique au site Vite", () => {
    expect(seatsLabel({ seats: 5, is_owner: false, members_count: 2, members: [] })).toBe("3 / 5");
    expect(seatsLabel({ seats: 5, is_owner: false, members: [] })).toBe("5 places");
    expect(seatsLabel({ seats: 1, is_owner: true, members: [], members_count: 0 })).toBe("1 / 1");
  });

  it("simple membre : nombre exact, aucun e-mail", async () => {
    expect(await show({ ...base, is_owner: false, members_count: 2, members: [] })).toBe("3 / 5");
    expect(screen.queryByText(/@/)).toBeNull();
  });

  it("titulaire : liste visible, members_count + 1", async () => {
    expect(await show({ ...base, is_owner: true, members_count: 1, members: [{ id: 1, email: "a@acme.io" }] })).toBe("2 / 5");
    expect(screen.getByText("a@acme.io")).toBeInTheDocument();
  });
});
