// Auth Next / H-Money — client API réel du port (src/port/lib/api.live.js) et activation au build (next.config.mjs).
// fetch est simulé : aucun accès réseau. On vérifie le CONTRAT envoyé (chemin même origine, méthode, en-têtes, corps)
// et la gestion des erreurs, contre la matrice H-Money (migration-next/HCOMPANY_HMONEY_MATRICE_VITE_NEXT_API.md).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { api, ApiError, NetworkError, BASE_URL, setAdminConfirm, clearAdminConfirm } from "../src/port/lib/api.live.js";
import * as selected from "../src/port/lib/api.js";
import { apiLive, isLoopbackOrigin } from "../next.config.mjs";

const json = (status, body, headers = {}) => new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json", ...headers } });
let calls;
beforeEach(() => {
  calls = [];
  vi.stubGlobal("fetch", vi.fn(async (url, init) => { calls.push({ url, ...init, headers: init.headers || {} }); return json(200, { ok: true, access_token: "A", refresh_token: "R", user: { id: 1 } }); }));
});
afterEach(() => { vi.unstubAllGlobals(); clearAdminConfirm(); });

describe("activation du client réel au build", () => {
  it("par défaut (tests, builds sans drapeau) : l'adaptateur sans réseau reste sélectionné", () => {
    expect(selected.API_LIVE).toBe(false);
    expect(selected.BASE_URL).toBe("");
    return expect(selected.api.money.corridors()).rejects.toThrow(/Non branché/);
  });
  it("HC_API_LIVE=1 + backend central Render (HTTPS) : activé", () => {
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "https://hcompany-backend-cp9u.onrender.com" })).toBe(true);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "https://hcompany-backend-cp9u.onrender.com/" })).toBe(true);
  });
  it("refusé sans drapeau, sans origine valide, en HTTP, ou vers un hôte non autorisé", () => {
    expect(apiLive({ API_ORIGIN: "https://hcompany-backend-cp9u.onrender.com" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "javascript:alert(1)" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "http://hcompany-backend-cp9u.onrender.com" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "https://hcompany-backend-cp9u.onrender.com:8443" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "https://api.pawapay.io" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "https://evil.onrender.com" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "http://localhost.evil.example" })).toBe(false);
  });
  it("aucun backend local : boucle locale refusée par défaut, réseau privé toujours refusé", () => {
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "http://localhost:8000" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "http://127.0.0.1:8000" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "http://192.168.8.100:8000", HC_API_ALLOW_LOOPBACK: "1" })).toBe(false);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "http://localhost:8000", HC_API_ALLOW_LOOPBACK: "1" })).toBe(true); // faux backend des tests
    expect(isLoopbackOrigin("http://[::1]:8000")).toBe(true);
    expect(isLoopbackOrigin("nope")).toBe(false);
  });
  it("un futur service de recette (même code) s'ajoute par HC_API_ALLOWED_HOSTS, en HTTPS seulement", () => {
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "https://hcompany-recette.onrender.com", HC_API_ALLOWED_HOSTS: "hcompany-recette.onrender.com" })).toBe(true);
    expect(apiLive({ HC_API_LIVE: "1", API_ORIGIN: "http://hcompany-recette.onrender.com", HC_API_ALLOWED_HOSTS: "hcompany-recette.onrender.com" })).toBe(false);
  });
});

describe("requêtes : même origine, cookies, en-têtes", () => {
  it("chemins relatifs uniquement, cookies envoyés (credentials: include)", async () => {
    expect(BASE_URL).toBe("");
    await api.money.corridors();
    expect(calls[0].url).toBe("/api/v1/money/corridors");
    expect(calls[0].credentials).toBe("include");
    expect(calls[0].method).toBe("GET");
  });
  it("Authorization: Bearer seulement si un jeton est fourni", async () => {
    await api.money.mine("TOK");
    await api.money.quote({ amount: 10, from: "ZM", to: "CD" });
    expect(calls[0].headers.Authorization).toBe("Bearer TOK");
    expect(calls[1].headers.Authorization).toBeUndefined();
    expect(calls[1].url).toBe("/api/v1/money/quote?amount=10&from=ZM&to=CD");
  });
  it("X-Admin-Confirm n'est joint qu'aux routes /admin, et seulement pendant sa validité", async () => {
    setAdminConfirm("CONF", 600);
    await api.money.admin.overview("T");
    await api.money.mine("T");
    expect(calls[0].headers["X-Admin-Confirm"]).toBe("CONF");
    expect(calls[1].headers["X-Admin-Confirm"]).toBeUndefined();
  });
  it("le jeton de rafraîchissement n'est gardé qu'en mémoire et un seul /auth/refresh tourne à la fois", async () => {
    await api.auth.signIn("a@example.com", "x");
    const [r1, r2] = await Promise.all([api.auth.refresh(), api.auth.refresh()]);
    expect(r1).toBe(r2);
    const refreshes = calls.filter((c) => c.url === "/api/v1/auth/refresh");
    expect(refreshes).toHaveLength(1);
    expect(JSON.parse(refreshes[0].body)).toEqual({ refresh_token: "R" });
  });
});

describe("erreurs", () => {
  it("réponse d'erreur JSON → ApiError avec le statut et le détail du serveur", async () => {
    fetch.mockResolvedValueOnce(json(403, { detail: "Vérifiez d'abord votre e-mail pour utiliser H-Money." }));
    const e = await api.money.quotes("T", {}).catch((x) => x);
    expect(e).toBeInstanceOf(ApiError);
    expect(e.status).toBe(403);
    expect(e.message).toMatch(/Vérifiez/);
  });
  it("serveur injoignable → NetworkError (distincte d'ApiError, sans statut : la clé d'idempotence est gardée)", async () => {
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    const e = await api.money.send("T", {}, "k".repeat(16)).catch((x) => x);
    expect(e).toBeInstanceOf(NetworkError);
    expect(e).not.toBeInstanceOf(ApiError);
    expect(e.status).toBeUndefined();
  });
  it("page HTML (relais absent, passerelle) → message « service indisponible », jamais un faux refus métier", async () => {
    fetch.mockResolvedValueOnce(new Response("<html>404</html>", { status: 404, headers: { "content-type": "text/html" } }));
    const e = await api.auth.signIn("a@example.com", "x").catch((x) => x);
    expect(e).toBeInstanceOf(ApiError);
    expect(e.message).toMatch(/momentanément indisponible/);
  });
  it("428 sur une route admin → confirmation effacée et événement émis", async () => {
    setAdminConfirm("CONF", 600);
    const seen = vi.fn(); window.addEventListener("hc:admin-confirm-required", seen);
    fetch.mockResolvedValueOnce(json(428, { detail: "Confirmez" }));
    await api.money.admin.overview("T").catch(() => {});
    window.removeEventListener("hc:admin-confirm-required", seen);
    expect(seen).toHaveBeenCalledTimes(1);
    await api.money.admin.overview("T"); // l'appel en 428 n'est pas enregistré (réponse simulée à part) : celui-ci est calls[0]
    expect(calls[0].headers["X-Admin-Confirm"]).toBeUndefined();
  });
});

// Matrice H-Money : chaque fonction appelée par l'interface → méthode + chemin du backend (app/money/*.py, main 05f0026).
const K = "idem-key-123456";
const MATRIX = [
  ["corridors", () => api.money.corridors(), "GET", "/api/v1/money/corridors"],
  ["quote", () => api.money.quote({ amount: 5, from: "ZM", to: "CD", mode: "send" }), "GET", "/api/v1/money/quote?amount=5&from=ZM&to=CD&mode=send"],
  ["compare", () => api.money.compare({ amount: 5, from: "ZM", to: "CD" }), "GET", "/api/v1/money/quote/compare?amount=5&from=ZM&to=CD"],
  ["change", () => api.money.change(1, "USD", "ZMW"), "GET", "/api/v1/money/change?amount=1&from=USD&to=ZMW"],
  ["quotes", () => api.money.quotes("T", { amount: 5 }), "POST", "/api/v1/money/quotes"],
  ["send", () => api.money.send("T", { amount: 5 }, K), "POST", "/api/v1/money/transfers", true],
  ["profile", () => api.money.profile("T", { full_name: "A B" }), "POST", "/api/v1/money/profile"],
  ["request", () => api.money.request("T", { amount_usd: 5 }), "POST", "/api/v1/money/requests"],
  ["viewRequest", () => api.money.viewRequest("T", "hm-1", "airtel"), "GET", "/api/v1/money/requests/hm-1?pay_op=airtel"],
  ["requestQuote", () => api.money.requestQuote("T", "HM-1", { pay_operator: "mtn" }), "POST", "/api/v1/money/requests/HM-1/quote"],
  ["payRequest", () => api.money.payRequest("T", "HM-1", { pay_phone: "0977" }, K), "POST", "/api/v1/money/requests/HM-1/pay", true],
  ["declineRequest", () => api.money.declineRequest("T", "HM-1"), "POST", "/api/v1/money/requests/HM-1/decline"],
  ["mine", () => api.money.mine("T"), "GET", "/api/v1/money/transfers"],
  ["transfer", () => api.money.transfer("T", "HM-1", true), "GET", "/api/v1/money/transfers/HM-1?refresh=true"],
  ["simulate", () => api.money.simulate("T", "HM-1", "completed"), "POST", "/api/v1/money/sim/HM-1/completed"],
  ["invoices.list", () => api.money.invoices.list("T"), "GET", "/api/v1/money/invoices"],
  ["invoices.clients", () => api.money.invoices.clients("T", "ali"), "GET", "/api/v1/money/invoices/clients?q=ali"],
  ["invoices.create", () => api.money.invoices.create("T", { items: [] }), "POST", "/api/v1/money/invoices"],
  ["invoices.view", () => api.money.invoices.view("T", "INV-1"), "GET", "/api/v1/money/invoices/INV-1"],
  ["invoices.pay", () => api.money.invoices.pay("T", "INV-1", { pay_phone: "0977" }, K), "POST", "/api/v1/money/invoices/INV-1/pay", true],
  ["agent.me", () => api.money.agent.me("T"), "GET", "/api/v1/money/agent/me"],
  ["agent.review", () => api.money.agent.review("T", "HM-1", { approve: true }), "POST", "/api/v1/money/agent/transactions/HM-1/review"],
  ["admin.settings", () => api.money.admin.settings("T"), "GET", "/api/v1/money/admin/settings"],
  ["admin.saveSettings", () => api.money.admin.saveSettings("T", {}), "PUT", "/api/v1/money/admin/settings"],
];
describe("contrat H-Money (matrice)", () => {
  it.each(MATRIX)("%s", async (_n, call, method, url, idem) => {
    await call();
    expect(calls[0].method).toBe(method);
    expect(calls[0].url).toBe(url);
    expect(calls[0].headers.Authorization).toBe(url.match(/corridors|quote\?|compare|change/) ? undefined : "Bearer T");
    if (idem) expect(calls[0].headers["Idempotency-Key"]).toBe(K);
    else expect(calls[0].headers["Idempotency-Key"]).toBeUndefined();
  });
});
