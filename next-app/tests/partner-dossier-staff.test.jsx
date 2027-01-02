import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent, waitFor, within, cleanup } from "@testing-library/react";
import { LanguageProvider } from "@/port/context/LanguageContext.jsx";
import { cookie } from "@/port/lib/memStore.js";
import DossierStaffPanel from "@/port/components/partners/DossierStaffPanel.jsx";
import PartnerConfigPanel from "@/port/components/admin/PartnerConfigPanel.jsx";

const doc = (over = {}) => ({ document_key: "id_document", label_fr: "Pièce d'identité", label_en: "ID", required: true, legal_status: "platform", status: "submitted", document: { id: 11, has_file: true, version: 1 }, ...over });
const dossier = (over = {}) => ({
  id: 7, dossier_version: 2, workflow_status: "under_review", company: "Chez Neph", contact_name: "Neph", email: "n@test.local", phone: "+260", category: "restaurant",
  registration_country: "ZM", activity_countries: ["ZM"], entity_type: "company", answers: {}, user_id: 42, submitted_at: "2026-12-21T02:00:00",
  agent_recommendation: "pending", documents: [doc(), doc({ document_key: "tax", label_fr: "Attestation fiscale", required: false, legal_status: "to_confirm", status: "missing", document: null })],
  history: [{ id: 1, action: "submitted", at: "2026-12-21T02:00:00", actor_role: "partner" }], ...over,
});

const mkApi = () => ({
  partnerDossier: {
    catalog: vi.fn().mockResolvedValue({ categories: [{ key: "restaurant", label_fr: "Restaurant", label_en: "Restaurant" }], countries: [{ code: "ZM", name_fr: "Zambie", name_en: "Zambia", is_service_country: true }] }),
    staff: {
      list: vi.fn().mockResolvedValue({ total: 1, items: [{ id: 7, company: "Chez Neph", contact_name: "Neph", email: "n@test.local", category: "restaurant", registration_country: "ZM", activity_countries: ["ZM"], workflow_status: "under_review", dossier_version: 2, created_at: "2026-12-21T01:00:00" }] }),
      get: vi.fn(), startReview: vi.fn().mockResolvedValue({}), reviewDocument: vi.fn().mockResolvedValue({}),
      requestInformation: vi.fn().mockResolvedValue({}), recommend: vi.fn().mockResolvedValue({}),
      documentBlobUrl: vi.fn().mockResolvedValue({ url: "blob:x", contentType: "image/png" }),
    },
    admin: {
      decide: vi.fn().mockResolvedValue({}), access: vi.fn().mockResolvedValue({ plan: { label_fr: "Standard" }, modules: [{ key: "restaurant", state: "active" }], accesses: [{ key: "relay_agency", label_fr: "Agence relais", state: "not_granted" }] }),
      setAccess: vi.fn().mockResolvedValue({}),
      moduleRequests: vi.fn().mockResolvedValue({ items: [{ id: 3, user_id: 42, email: "n@test.local", target: "lodging", status: "requested", plan: { label_fr: "Standard", active_modules: 1, max_modules: 2 } }] }), // forme réelle du backend
      decideModuleRequest: vi.fn().mockResolvedValue({}),
      config: vi.fn().mockResolvedValue({ categories: [], document_types: [{ key: "id_document", label_fr: "Pièce d'identité", label_en: "ID", formats: "pdf,jpg", max_mb: 5, has_expiry: true, is_active: true }], requirements: [] }),
      putDocumentType: vi.fn().mockResolvedValue({}), addRequirement: vi.fn().mockResolvedValue({}), putRequirement: vi.fn().mockResolvedValue({}), putCategory: vi.fn().mockResolvedValue({}),
    },
  },
  admin: { updateAccountStatus: vi.fn().mockResolvedValue({}) },
});
const withAuth = (f) => f("tk");
const wrap = (el) => render(<LanguageProvider>{el}</LanguageProvider>);

describe("DP-4 Staff : dossiers partenaires", () => {
  let api;
  beforeEach(() => { cookie.set("hc_lang", "fr"); api = mkApi(); });

  it("agent : liste, détail, refus motivé d'une pièce, jamais de décision finale", async () => {
    api.partnerDossier.staff.get.mockResolvedValue(dossier());
    wrap(<DossierStaffPanel mode="agent" withAuth={withAuth} api={api} />);
    fireEvent.click(await screen.findByText("Chez Neph"));
    await screen.findByText("Pièce d'identité");
    expect(screen.queryByRole("button", { name: /Décision finale/ })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Refuser/ }));
    expect(screen.getByRole("button", { name: "Confirmer" })).toBeDisabled(); // motif obligatoire
    fireEvent.change(screen.getByLabelText(/Motif/), { target: { value: "Photo floue" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmer" }));
    await waitFor(() => expect(api.partnerDossier.staff.reviewDocument).toHaveBeenCalledWith("tk", 11, { decision: "reject", reason: "Photo floue" }));
    // pièce juridiquement incertaine : affichée facultative et « à confirmer »
    expect(screen.getByText(/facultative · à confirmer/)).toBeInTheDocument();
  });

  it("agent : recommandation avec note obligatoire", async () => {
    api.partnerDossier.staff.get.mockResolvedValue(dossier({ documents: [doc({ status: "accepted" })] }));
    wrap(<DossierStaffPanel mode="agent" withAuth={withAuth} api={api} />);
    fireEvent.click(await screen.findByText("Chez Neph"));
    fireEvent.click(await screen.findByRole("button", { name: "Transmettre à l'admin" }));
    fireEvent.click(screen.getByRole("button", { name: /Envoyer/ }));
    expect(api.partnerDossier.staff.recommend).not.toHaveBeenCalled();
    fireEvent.change(screen.getByLabelText(/Note pour l'admin/), { target: { value: "Dossier complet" } });
    fireEvent.click(screen.getByRole("button", { name: /Envoyer/ }));
    await waitFor(() => expect(api.partnerDossier.staff.recommend).toHaveBeenCalledWith("tk", 7, { recommendation: "approve", note: "Dossier complet" }));
  });

  it("agent : demande de complément avec pièces ciblées", async () => {
    api.partnerDossier.staff.get.mockResolvedValue(dossier());
    wrap(<DossierStaffPanel mode="agent" withAuth={withAuth} api={api} />);
    fireEvent.click(await screen.findByText("Chez Neph"));
    fireEvent.click(await screen.findByRole("button", { name: "Demander un complément" }));
    fireEvent.change(screen.getByLabelText(/Ce qui est demandé/), { target: { value: "Merci de fournir l'attestation" } });
    fireEvent.click(screen.getByRole("checkbox", { name: "Attestation fiscale" }));
    fireEvent.click(screen.getByRole("button", { name: /Envoyer/ }));
    await waitFor(() => expect(api.partnerDossier.staff.requestInformation).toHaveBeenCalledWith("tk", 7, { reason: "Merci de fournir l'attestation", documents: ["tax"] }));
  });

  it("admin : décision finale motivée sur un dossier transmis", async () => {
    api.partnerDossier.staff.get.mockResolvedValue(dossier({ workflow_status: "pending_review", agent_recommendation: "forwarded", documents: [doc({ status: "accepted" })] }));
    wrap(<DossierStaffPanel mode="admin" withAuth={withAuth} api={api} />);
    fireEvent.click(await screen.findByText("Chez Neph"));
    expect(await screen.findByText(/Avis favorable/)).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Décision finale" }));
    fireEvent.click(screen.getByRole("button", { name: "Confirmer : accepter le partenariat" }));
    await waitFor(() => expect(api.partnerDossier.admin.decide).toHaveBeenCalledWith("tk", 7, { decision: "approve", reason: null }));
  });

  it("admin : accès agence relais (non-module) et suspension du compte", async () => {
    api.partnerDossier.staff.get.mockResolvedValue(dossier({ workflow_status: "approved" }));
    wrap(<DossierStaffPanel mode="admin" withAuth={withAuth} api={api} />);
    fireEvent.click(await screen.findByText("Chez Neph"));
    const box = (await screen.findByText(/Accès accordés/)).closest("section");
    fireEvent.click(within(box).getByRole("button", { name: "Accorder" }));
    fireEvent.change(within(box).getByLabelText(/Motif/), { target: { value: "Photo floue" } });
    fireEvent.click(within(box).getAllByRole("button", { name: "Accorder" })[1]);
    await waitFor(() => expect(api.partnerDossier.admin.setAccess).toHaveBeenCalledWith("tk", 42, "relay_agency", { active: true, reason: "Photo floue" }));
    await waitFor(() => expect(within(box).queryByLabelText(/Motif/)).toBeNull());
    fireEvent.click(within(box).getByRole("button", { name: "Suspendre le compte" }));
    expect(api.admin.updateAccountStatus).not.toHaveBeenCalled(); // confirmation dans la page
    fireEvent.click(within(box).getByRole("button", { name: "Confirmer" }));
    await waitFor(() => expect(api.admin.updateAccountStatus).toHaveBeenCalledWith("tk", 7, "disabled"));
  });

  it("admin : demandes de modules et types de pièces", async () => {
    wrap(<PartnerConfigPanel withAuth={withAuth} api={api} />);
    fireEvent.click(await screen.findByRole("button", { name: /Accorder/ }));
    fireEvent.change(screen.getByLabelText(/Motif/), { target: { value: "Photo floue" } });
    fireEvent.click(screen.getByRole("button", { name: "Confirmer : accorder" }));
    await waitFor(() => expect(api.partnerDossier.admin.decideModuleRequest).toHaveBeenCalledWith("tk", 3, { decision: "approve", reason: "Photo floue" }));
    fireEvent.click(screen.getByRole("tab", { name: "Types de pièces" }));
    const row = (await screen.findByDisplayValue("pdf,jpg")).closest("tr");
    fireEvent.change(within(row).getByDisplayValue("5"), { target: { value: "8" } });
    fireEvent.click(within(row).getByRole("button", { name: "Enregistrer" }));
    await waitFor(() => expect(api.partnerDossier.admin.putDocumentType).toHaveBeenCalledWith("tk", "id_document", expect.objectContaining({ max_mb: 8, formats: ["pdf", "jpg"] })));
  });

  it("actions alignées sur les états du backend", async () => {
    const open = async (mode, over) => {
      cleanup(); api.partnerDossier.staff.get.mockResolvedValue(dossier(over));
      wrap(<DossierStaffPanel mode={mode} withAuth={withAuth} api={api} />);
      fireEvent.click(await screen.findByText("Chez Neph"));
      await screen.findByText("Pièce d'identité");
      return (name) => !!screen.queryByRole("button", { name });
    };
    let has = await open("agent", { workflow_status: "submitted" });
    expect([has("Commencer l'examen"), has("Accepter"), has("Transmettre à l'admin")]).toEqual([true, false, false]);
    has = await open("agent", { workflow_status: "needs_information" });
    expect([has("Accepter"), has("Demander un complément")]).toEqual([false, false]);
    // avis défavorable : l'admin ne peut pas accepter, mais peut demander un complément ou refuser
    has = await open("admin", { workflow_status: "pending_review", agent_recommendation: "rejected", agent_note: "Adresse introuvable" });
    expect(screen.getByText("Adresse introuvable")).toBeInTheDocument();
    expect(has("Demander un complément")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Décision finale" }));
    expect(screen.queryByRole("radio", { name: "Accepter le partenariat" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Confirmer : refuser le dossier" }));
    expect(api.partnerDossier.admin.decide).not.toHaveBeenCalled(); // motif obligatoire
  });
});
