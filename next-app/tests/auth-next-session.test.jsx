// Auth Next — session unique du port (src/port/context/session.js) et contexte Utilisateur en mode API (HC_API_LIVE=1).
// L'API est simulée : aucun accès réseau. On vérifie la continuité entre fournisseurs (les 9 layouts), la restauration
// unique, le renouvellement après 401, l'expiration, la déconnexion et l'absence de stockage navigateur.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, act, waitFor } from "@testing-library/react";

const nav = vi.hoisted(() => ({ push: vi.fn(), replace: vi.fn() }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push, replace: nav.replace, back: vi.fn(), forward: vi.fn() }),
  usePathname: () => "/money", useSearchParams: () => new URLSearchParams(""), useParams: () => ({}),
}));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }) => <a href={href} {...rest}>{children}</a> }));

const { FakeApiError } = vi.hoisted(() => ({ FakeApiError: class extends Error { constructor(m, status) { super(m); this.name = "ApiError"; this.status = status; } } }));
const A = vi.hoisted(() => ({}));
vi.mock("@/port/lib/api.js", () => ({
  API_LIVE: true,
  ApiError: FakeApiError,
  api: { auth: {
    refresh: (...a) => A.refresh(...a), signIn: (...a) => A.signIn(...a), logout: (...a) => A.logout(...a),
    verifyOtp: (...a) => A.verifyOtp(...a), signInPartner: vi.fn(), signUp: vi.fn(), resetPassword: vi.fn(), oauthComplete: vi.fn(),
  } },
}));

import * as S from "../src/port/context/session.js";
import { UserProvider, useUser } from "../src/port/context/Usercontext.jsx";

const U = { id: 2, email: "alice@example.com" };
beforeEach(() => {
  S.__resetSession();
  A.refresh = vi.fn(async () => ({ access_token: "A1", user: U }));
  A.signIn = vi.fn(async () => ({ access_token: "A0", user: U }));
  A.logout = vi.fn(async () => ({}));
  nav.push.mockReset(); nav.replace.mockReset();
});
afterEach(() => vi.restoreAllMocks());

function Probe({ id }) {
  const u = useUser();
  return <p data-testid={id}>{u.isLoading ? "loading" : u.isAuthenticated ? `in:${u.user.email}:${u.token}` : "out"}</p>;
}

describe("session unique entre layouts", () => {
  it("plusieurs UserProvider (layouts différents) partagent UN état et UN seul /auth/refresh", async () => {
    const a = render(<UserProvider><Probe id="app" /></UserProvider>);       // ex. layout /app
    render(<UserProvider><Probe id="port" /></UserProvider>);                // ex. layout (port)
    await waitFor(() => expect(screen.getByTestId("app")).toHaveTextContent("in:alice@example.com:A1"));
    expect(screen.getByTestId("port")).toHaveTextContent("in:alice@example.com:A1");
    a.unmount(); // navigation côté client : un layout est démonté, un autre monté
    render(<UserProvider><Probe id="app2" /></UserProvider>);
    expect(screen.getByTestId("app2")).toHaveTextContent("in:alice@example.com:A1"); // pas de « loading », pas de perte
    expect(A.refresh).toHaveBeenCalledTimes(1);
  });
  it("sans cookie de session valide : état « déconnecté », sans erreur", async () => {
    A.refresh = vi.fn(async () => { throw new FakeApiError("Session expirée, reconnectez-vous.", 401); });
    render(<UserProvider><Probe id="p" /></UserProvider>);
    expect(screen.getByTestId("p")).toHaveTextContent("loading"); // les pages privées attendent avant de rediriger
    await waitFor(() => expect(screen.getByTestId("p")).toHaveTextContent("out"));
  });
});

describe("withAuth : renouvellement et expiration", () => {
  it("attend la restauration puis utilise le jeton restauré", async () => {
    const fn = vi.fn(async (t) => t);
    await expect(S.withAuth(fn)).resolves.toBe("A1");
    expect(A.refresh).toHaveBeenCalledTimes(1);
  });
  it("jeton expiré (401) → un /auth/refresh puis UN seul rejeu avec le nouveau jeton", async () => {
    await S.ensureRestored();
    A.refresh = vi.fn(async () => ({ access_token: "A2", user: U }));
    const fn = vi.fn(async (t) => { if (t === "A1") throw new FakeApiError("expiré", 401); return `ok:${t}`; });
    await expect(S.withAuth(fn)).resolves.toBe("ok:A2");
    expect(fn).toHaveBeenCalledTimes(2);
    expect(S.getSnapshot().token).toBe("A2");
  });
  it("session vraiment terminée (refresh refusé) → erreur remontée et session effacée", async () => {
    await S.ensureRestored();
    A.refresh = vi.fn(async () => { throw new FakeApiError("Session expirée, reconnectez-vous.", 401); });
    await expect(S.withAuth(async () => { throw new FakeApiError("expiré", 401); })).rejects.toThrow(/Session expirée/);
    expect(S.getSnapshot()).toMatchObject({ user: null, token: null, status: "ready" });
  });
  it("les autres erreurs (403, 422, réseau) ne déclenchent aucun refresh", async () => {
    await S.ensureRestored();
    await expect(S.withAuth(async () => { throw new FakeApiError("e-mail non vérifié", 403); })).rejects.toMatchObject({ status: 403 });
    await expect(S.withAuth(async () => { throw new Error("réseau"); })).rejects.toThrow("réseau");
    expect(A.refresh).toHaveBeenCalledTimes(1); // celui de la restauration seulement
  });
});

describe("connexion et déconnexion", () => {
  it("signIn ouvre la session pour tous les composants abonnés", async () => {
    A.refresh = vi.fn(async () => { throw new FakeApiError("x", 401); });
    render(<UserProvider><Probe id="p" /></UserProvider>);
    await waitFor(() => expect(screen.getByTestId("p")).toHaveTextContent("out"));
    await act(() => S.signIn("alice@example.com", "pw"));
    expect(screen.getByTestId("p")).toHaveTextContent("in:alice@example.com:A0");
  });
  it("signOut efface la session même si /auth/logout échoue, puis ramène sur « / » (bascule : /app retiré)", async () => {
    A.logout = vi.fn(async () => { throw new Error("hors ligne"); });
    let out;
    function Btn() { out = useUser().signOut; return null; }
    render(<UserProvider><Probe id="p" /><Btn /></UserProvider>);
    await waitFor(() => expect(screen.getByTestId("p")).toHaveTextContent("in:"));
    await act(() => out());
    expect(screen.getByTestId("p")).toHaveTextContent("out");
    expect(nav.replace).toHaveBeenCalledWith("/");
  });
  it("aucun jeton n'est écrit dans le stockage du navigateur ni dans un cookie lisible", async () => {
    const setItem = vi.spyOn(Storage.prototype, "setItem");
    await S.signIn("alice@example.com", "pw");
    await S.withAuth(async (t) => t);
    expect(setItem).not.toHaveBeenCalled();
    expect(document.cookie).not.toMatch(/A0|A1|token/);
  });
});
