// M3 Phase 2 / M2-B2 — état de navigation (state de React Router) conservé dans history.state par l'adaptateur src/port/router.jsx.
// (jsdom n'a pas de <html lang> servi : la langue du proxy est donnée par le cookie hc_lang dans ces tests.)
// Environnement navigateur simulé (src/lib/nav-state.js : __setNavEnv) : on vérifie les écritures d'historique sans recharger jsdom.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";

const nav = { pathname: "/", params: {}, search: "", push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push, replace: nav.replace, back: vi.fn(), forward: vi.fn() }),
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(nav.search),
  useParams: () => nav.params,
}));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }) => <a href={href} {...rest}>{children}</a> }));
const apiMock = vi.hoisted(() => ({ invite: null }));
vi.mock("@/port/lib/api.js", async (orig) => {
  const m = await orig();
  // Seul l'appel de lecture d'invitation est simulé (pour afficher les liens de connexion) ; tout le reste garde le bouchon.
  return { ...m, api: new Proxy(m.api, { get: (t, k) => (k === "partnerHub" ? { invite: (c) => (apiMock.invite ? Promise.resolve(apiMock.invite(c)) : Promise.reject(new Error("off"))) } : t[k]) }) };
});

import { __setNavEnv, navigateWithState, syncNavState, readNavState, resetNavState, stateTarget, rootOf, proxyLang, STATE_KEY } from "../src/lib/nav-state.js";
import { Link, Navigate, useNavigate, useLocation } from "../src/port/router.jsx";
import { LanguageProvider } from "../src/port/context/LanguageContext.jsx";
import { ToastProvider } from "../src/port/context/ToastContext.jsx";
import VerifyOtp from "../src/port/pages/auth/VerifyOtp.jsx";
import SignIn from "../src/port/pages/auth/SignIn.jsx";
import QrScan from "../src/port/pages/qr/QrScan.jsx";
import PartnerApply from "../src/port/pages/PartnerApply.jsx";

// Navigateur simulé : une pile d'entrées { url, state } ; pushState/replaceState comme le navigateur (Next ajoute __NA).
function makeEnv(start, cookie = "") {
  const e = {
    entries: [{ url: start, state: { __NA: true } }], i: 0, reloads: 0, assigned: [], cookie,
    get cur() { return this.entries[this.i]; },
    location: null, history: null, document: null,
    addEventListener: () => {}, removeEventListener: () => {},
  };
  const parse = (u) => new URL(u, "http://localhost");
  e.location = {
    get pathname() { return parse(e.cur.url).pathname; }, get search() { return parse(e.cur.url).search; },
    reload: vi.fn(() => { e.reloads++; }), assign: vi.fn((u) => e.assigned.push(u)), replace: vi.fn((u) => e.assigned.push(u)),
  };
  e.history = {
    get state() { return e.cur.state; },
    pushState: vi.fn((s, _t, u) => { e.entries = e.entries.slice(0, e.i + 1); e.entries.push({ url: u ?? e.cur.url, state: structuredClone(s) }); e.i++; }),
    replaceState: vi.fn((s, _t, u) => { e.entries[e.i] = { url: u ?? e.cur.url, state: structuredClone(s) }; }),
  };
  e.document = { get cookie() { return e.cookie; } };
  return e;
}
// Navigation douce simulée de Next : nouvelle entrée sans état personnalisé (preserveCustomHistoryState = false).
const nextPush = (env) => (u) => { env.history.pushState({ __NA: true }, "", u); nav.pathname = env.location.pathname; nav.search = env.location.search.slice(1); };

let env;
const go = (start, cookie) => { env = makeEnv(start, cookie); __setNavEnv(env); nav.pathname = env.location.pathname; nav.search = env.location.search.slice(1); resetNavState(); };
beforeEach(() => { nav.push.mockReset(); nav.replace.mockReset(); nav.params = {}; apiMock.invite = null; });
afterAll(() => __setNavEnv(null));
const Providers = ({ children }) => <LanguageProvider initialLang="fr"><ToastProvider>{children}</ToastProvider></LanguageProvider>;

describe("M2-B2 — fonctions pures", () => {
  it("rootOf : /fr|/en = mise en page racine « lang », le reste = « legacy »", () => {
    expect(rootOf("/fr/connexion")).toBe("lang"); expect(rootOf("/en")).toBe("lang"); expect(rootOf("/fragment")).toBe("legacy"); expect(rootOf("/verifier")).toBe("legacy");
  });
  it("stateTarget : route migrée visée depuis une page sans préfixe → /{lang} ; sinon inchangée", () => {
    expect(stateTarget("/connexion", "/scanner", "fr")).toBe("/fr/connexion");
    expect(stateTarget("/creer-un-compte?x=1#y", "/demande-partenariat", "en")).toBe("/en/creer-un-compte?x=1#y");
    expect(stateTarget("/verifier", "/fr/connexion", "fr")).toBe("/verifier"); // non migrée
    expect(stateTarget("/connexion", "/scanner", null)).toBe("/connexion"); // langue inconnue : pas de pari
    expect(stateTarget("/qr/ABCDEFGH12", "/scanner", "fr")).toBe("/qr/ABCDEFGH12");
    expect(stateTarget("/h/inconnu", "/scanner", "fr")).toBe("/h/inconnu");
    expect(stateTarget("//evil.example/x", "/scanner", "fr")).toBe("//evil.example/x");
  });
  it("proxyLang : cookie hc_lang valide > langue servie au chargement > null", () => {
    expect(proxyLang("a=1; hc_lang=en", "fr")).toBe("en");
    expect(proxyLang("hc_lang=xx", "fr")).toBe("fr");
    expect(proxyLang("", "en")).toBe("en");
    expect(proxyLang("", "")).toBeNull();
  });
});

describe("M2-B2 — navigateWithState", () => {
  it("sans état : router.push/replace exactement comme avant, aucune écriture d'historique", () => {
    go("/fr/connexion");
    expect(navigateWithState({ router: nav, href: "/verifier" })).toBe("plain");
    expect(nav.push).toHaveBeenCalledWith("/verifier");
    navigateWithState({ router: nav, href: "/x", replace: true });
    expect(nav.replace).toHaveBeenCalledWith("/x");
    expect(env.history.pushState).not.toHaveBeenCalled(); expect(env.history.replaceState).not.toHaveBeenCalled(); expect(env.location.reload).not.toHaveBeenCalled();
  });
  it("même racine : router.push inchangé, état lisible dès l'arrivée puis écrit dans l'entrée (clés de Next conservées)", () => {
    go("/formations/bouquets");
    nav.push.mockImplementation(nextPush(env));
    expect(navigateWithState({ router: nav, href: "/money?x=1", state: { tab: "pay" } })).toBe("soft");
    expect(nav.push).toHaveBeenCalledWith("/money?x=1");
    expect(readNavState()).toEqual({ tab: "pay" }); // avant l'écriture
    syncNavState();
    expect(env.history.state).toEqual({ __NA: true, [STATE_KEY]: { tab: "pay" } });
    expect(env.cur.url).toBe("/money?x=1"); // l'URL n'est pas touchée
    expect(readNavState()).toEqual({ tab: "pay" });
  });
  it("même racine, arrivée ailleurs (redirection) : l'état est abandonné", () => {
    go("/formations/bouquets");
    nav.push.mockImplementation(() => nextPush(env)("/autre"));
    navigateWithState({ router: nav, href: "/money", state: { tab: "pay" } });
    syncNavState();
    expect(readNavState()).toBeNull(); expect(env.history.state[STATE_KEY]).toBeUndefined();
  });
  it("racines différentes : nouvelle entrée avec son état (marquée __NA) puis rechargement ; aucun router.push", () => {
    go("/fr/connexion");
    expect(navigateWithState({ router: nav, href: "/verifier", state: { email: "a@example.test", purpose: "login", redirectTo: "/" } })).toBe("hard");
    expect(env.history.pushState).toHaveBeenCalledWith({ __NA: true, usr: { email: "a@example.test", purpose: "login", redirectTo: "/" } }, "", "/verifier");
    expect(env.location.reload).toHaveBeenCalledTimes(1);
    expect(nav.push).not.toHaveBeenCalled();
    expect(env.entries).toHaveLength(2); // une seule entrée ajoutée, comme le chargement complet que Next ferait
  });
  it("depuis une page sans préfixe, une route migrée est visée sous la langue du proxy (pas de 307 qui perdrait l'état)", () => {
    go("/scanner", "hc_lang=en");
    navigateWithState({ router: nav, href: "/connexion", state: { redirectTo: "/scanner" } });
    expect(env.history.pushState).toHaveBeenCalledWith({ __NA: true, usr: { redirectTo: "/scanner" } }, "", "/en/connexion");
  });
  it("replace : remplace l'entrée courante au lieu d'en ajouter une", () => {
    go("/fr/connexion");
    navigateWithState({ router: nav, href: "/verifier", state: { a: 1 }, replace: true });
    expect(env.history.replaceState).toHaveBeenCalledWith({ __NA: true, usr: { a: 1 } }, "", "/verifier");
    expect(env.entries).toHaveLength(1);
  });
  it("état non sérialisable : navigation complète sans état, comme avant", () => {
    go("/fr/connexion");
    env.history.pushState.mockImplementation(() => { throw new DOMException("x", "DataCloneError"); });
    navigateWithState({ router: nav, href: "/verifier", state: { f: () => 1 } });
    expect(env.location.assign).toHaveBeenCalledWith("/verifier"); expect(env.location.reload).not.toHaveBeenCalled();
  });
  it("aucune donnée d'état dans l'URL, quel que soit le cas", () => {
    for (const [from, to] of [["/fr/connexion", "/verifier"], ["/scanner", "/connexion"], ["/formations/bouquets", "/money"]]) {
      go(from); nav.push.mockImplementation(nextPush(env));
      navigateWithState({ router: nav, href: to, state: { email: "secret@example.test" } }); syncNavState();
      expect(env.entries.map((x) => x.url).join(" ")).not.toMatch(/secret|example\.test|usr|state/);
    }
  });
});

describe("M2-B2 — composants de l'adaptateur", () => {
  function Show() { const l = useLocation(); return <output>{JSON.stringify(l.state)}</output>; }
  it("useLocation().state restitue history.state.usr, null sinon", () => {
    go("/verifier"); env.entries[0].state = { __NA: true, usr: { email: "a@example.test" } };
    const { unmount } = render(<Show />);
    expect(screen.getByRole("status").textContent).toBe('{"email":"a@example.test"}');
    unmount();
    go("/verifier"); render(<Show />);
    expect(screen.getByRole("status").textContent).toBe("null");
  });
  it("Link : href rendu inchangé ; sans state le clic n'est pas intercepté ; clic modifié ou nouvel onglet non intercepté", () => {
    go("/scanner", "hc_lang=fr");
    render(<><Link to="/connexion">a</Link><Link to="/connexion" state={{ redirectTo: "/scanner" }}>b</Link><Link to="/connexion" state={{ x: 1 }} target="_blank">c</Link></>);
    for (const t of ["a", "b", "c"]) expect(screen.getByText(t).getAttribute("href")).toBe("/connexion");
    fireEvent.click(screen.getByText("a")); fireEvent.click(screen.getByText("b"), { ctrlKey: true }); fireEvent.click(screen.getByText("c"));
    expect(env.history.pushState).not.toHaveBeenCalled(); expect(nav.push).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("b"));
    expect(env.history.pushState).toHaveBeenCalledWith({ __NA: true, usr: { redirectTo: "/scanner" } }, "", "/fr/connexion");
  });
  it("Link sous /fr : le préfixe de l'adaptateur s'applique avant l'état (même racine → navigation douce)", () => {
    go("/fr/infos"); nav.push.mockImplementation(nextPush(env));
    render(<Link to="/connexion" state={{ mode: "password" }}>c</Link>);
    expect(screen.getByText("c").getAttribute("href")).toBe("/fr/connexion");
    fireEvent.click(screen.getByText("c"));
    expect(nav.push).toHaveBeenCalledWith("/fr/connexion"); expect(env.location.reload).not.toHaveBeenCalled();
  });
  it("useNavigate et Navigate transmettent state ; sans state rien ne change", () => {
    go("/fr/connexion");
    function Btn() { const n = useNavigate(); return <button onClick={() => n("/verifier", { state: { email: "a@example.test" } })}>go</button>; }
    render(<Btn />); fireEvent.click(screen.getByText("go"));
    expect(env.history.pushState).toHaveBeenCalledWith({ __NA: true, usr: { email: "a@example.test" } }, "", "/verifier");
    go("/fr/connexion"); render(<Navigate to="/verifier" replace />);
    expect(nav.replace).toHaveBeenCalledWith("/verifier"); expect(env.history.replaceState).not.toHaveBeenCalled();
  });
});

describe("M2-B2 — parcours des pages portées (comportement Vite rétabli)", () => {
  it("/verifier avec l'état reçu de /connexion : affiche l'e-mail, aucun renvoi vers /connexion", () => {
    go("/verifier"); env.entries[0].state = { __NA: true, usr: { email: "a@example.test", purpose: "login", redirectTo: "/scanner" } };
    render(<Providers><VerifyOtp /></Providers>);
    expect(screen.getAllByText("a@example.test").length).toBeGreaterThan(0);
    expect(nav.push).not.toHaveBeenCalled(); expect(env.history.pushState).not.toHaveBeenCalled();
  });
  it("/verifier sans état (accès direct) : renvoi vers /connexion, ou /creer-un-compte pour une inscription (inchangé)", () => {
    go("/verifier"); render(<Providers><VerifyOtp /></Providers>);
    expect(nav.push).toHaveBeenCalledWith("/connexion");
  });
  it("/connexion → /verifier : l'e-mail, l'objectif et la destination sont transmis par history.state", () => {
    go("/fr/connexion"); render(<Providers><SignIn /></Providers>);
    const input = document.querySelector('input[type="email"]');
    fireEvent.change(input, { target: { value: " a@example.test " } });
    fireEvent.submit(input.closest("form"));
    expect(env.history.pushState).toHaveBeenCalledWith({ __NA: true, usr: { email: "a@example.test", purpose: "login", redirectTo: "/" } }, "", "/verifier");
    expect(env.location.reload).toHaveBeenCalled();
  });
  it("/connexion relit redirectTo reçu (ex. depuis /scanner) et le transmet à /verifier", () => {
    go("/fr/connexion"); env.entries[0].state = { __NA: true, usr: { redirectTo: "/scanner" } };
    render(<Providers><SignIn /></Providers>);
    const input = document.querySelector('input[type="email"]');
    fireEvent.change(input, { target: { value: "a@example.test" } }); fireEvent.submit(input.closest("form"));
    expect(env.history.pushState.mock.calls[0][0].usr.redirectTo).toBe("/scanner");
  });
  it("/scanner et /qr/:code non connectés : « Se connecter » emporte la page de retour", () => {
    go("/scanner", "hc_lang=fr"); render(<Providers><QrScan /></Providers>);
    fireEvent.click(screen.getByRole("link", { name: /connecter/i }));
    expect(env.history.pushState).toHaveBeenCalledWith({ __NA: true, usr: { redirectTo: "/scanner" } }, "", "/fr/connexion");
  });
  it("/qr/:code : la page de retour garde le code tel quel", () => {
    go("/qr/ABCDEFGH12", "hc_lang=fr"); nav.params = { code: "ABCDEFGH12" }; render(<Providers><QrScan /></Providers>);
    fireEvent.click(screen.getByRole("link", { name: /connecter/i }));
    expect(env.history.pushState.mock.calls[0][0].usr).toEqual({ redirectTo: "/qr/ABCDEFGH12" });
  });
  it("/demande-partenariat?token=… non connecté : retour = URL de la page avec le jeton (formule Vite), jeton intact dans l'URL courante", async () => {
    const raw = "?token=a%2Bb%2F%3D~x";
    go("/demande-partenariat" + raw, "hc_lang=fr");
    apiMock.invite = (c) => { expect(c).toBe("a+b/=~x"); return { email: "p@example.test" }; };
    render(<Providers><PartnerApply /></Providers>);
    const link = await screen.findByRole("link", { name: "Se connecter" });
    fireEvent.click(link);
    const expected = `/demande-partenariat?token=${encodeURIComponent("a+b/=~x")}`;
    expect(env.history.pushState).toHaveBeenCalledWith({ __NA: true, usr: { redirectTo: expected } }, "", "/fr/connexion");
    expect(env.entries[0].url).toBe("/demande-partenariat" + raw); // l'entrée d'origine (et son jeton) n'est pas modifiée
    await act(async () => {});
  });
});
