// M3 Phase 2 / M2-B2 — état de navigation (state de React Router) conservé dans history.state par l'adaptateur src/port/router.jsx.
// (jsdom n'a pas de <html lang> servi : la langue du proxy est donnée par le cookie hc_lang dans ces tests.)
// Environnement navigateur simulé (src/lib/nav-state.js : __setNavEnv) : on vérifie les écritures d'historique sans recharger jsdom.
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { useState } from "react";

const nav = { pathname: "/", params: {}, search: "", push: vi.fn(), replace: vi.fn() };
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push, replace: nav.replace, back: vi.fn(), forward: vi.fn() }),
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(nav.search),
  useParams: () => nav.params,
}));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }) => <a href={href} {...rest}>{children}</a> }));
const apiMock = vi.hoisted(() => ({ invite: null, otp: [] }));
vi.mock("@/port/lib/api.js", async (orig) => {
  const m = await orig();
  // Seul l'appel de lecture d'invitation est simulé (pour afficher les liens de connexion) ; tout le reste garde le bouchon.
  // Lot 1 (L-1) : la demande de code OTP est enregistrée (apiMock.otp) pour vérifier QUI l'envoie et combien de fois.
  const auth = new Proxy(m.api.auth, { get: (t, k) => (k === "requestOtp" ? (...a) => { apiMock.otp.push(a); return Promise.resolve({}); } : t[k]) });
  return { ...m, api: new Proxy(m.api, { get: (t, k) => (k === "partnerHub" ? { invite: (c) => (apiMock.invite ? Promise.resolve(apiMock.invite(c)) : Promise.reject(new Error("off"))) } : k === "auth" ? auth : t[k]) }) };
});

import { __setNavEnv, __afterReload, navigateWithState, syncNavState, readNavState, resolveNavState, resetNavState, stateTarget, rootOf, proxyLang, STATE_KEY } from "../src/lib/nav-state.js";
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
    reload: vi.fn(() => { e.reloads++; __afterReload(); }), /* le document rechargé repart d'un module neuf */ assign: vi.fn((u) => e.assigned.push(u)), replace: vi.fn((u) => e.assigned.push(u)),
  };
  e.history = {
    get state() { return e.cur.state; },
    pushState: vi.fn((s, _t, u) => { e.entries = e.entries.slice(0, e.i + 1); e.entries.push({ url: u ?? e.cur.url, state: structuredClone(s) }); e.i++; }),
    replaceState: vi.fn((s, _t, u) => { e.entries[e.i] = { url: u ?? e.cur.url, state: structuredClone(s) }; }),
  };
  e.document = { get cookie() { return e.cookie; } };
  return e;
}
// Navigation douce simulée de Next, dans l'ordre réel (Next 16, app-router.js) : 1) la page d'arrivée est RENDUE avec le nouveau
// chemin (usePathname/useSearchParams) alors que window.location et history.state sont encore ceux de la page de départ ;
// 2) au commit, HistoryUpdater pousse l'entrée (sans état personnalisé : preserveCustomHistoryState = false).
const nextRender = (u) => { const x = new URL(u, "http://localhost"); nav.pathname = x.pathname; nav.search = x.search.slice(1); };
const nextCommit = (env, u) => env.history.pushState({ __NA: true }, "", u);
const nextPush = (env) => (u) => { nextRender(u); nextCommit(env, u); };
const renderState = () => resolveNavState(nav.pathname, nav.search, readNavState());

let env;
const go = (start, cookie) => { __afterReload(); env = makeEnv(start, cookie); __setNavEnv(env); nav.pathname = env.location.pathname; nav.search = env.location.search.slice(1); resetNavState(); };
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
  it("même racine (A-1) : état servi au PREMIER rendu, quand Next rend la page d'arrivée avant d'écrire l'URL ; puis écrit dans l'entrée", () => {
    go("/formations/bouquets");
    nav.push.mockImplementation(nextRender); // le rendu seulement : l'URL du navigateur n'a pas encore changé
    expect(navigateWithState({ router: nav, href: "/money?x=1", state: { tab: "pay" } })).toBe("soft");
    expect(nav.push).toHaveBeenCalledWith("/money?x=1");
    expect(env.cur.url).toBe("/formations/bouquets");
    expect(renderState()).toEqual({ tab: "pay" }); // premier rendu de /money
    syncNavState(); // un effet qui passerait avant le commit de Next n'écrit rien
    expect(env.history.state[STATE_KEY]).toBeUndefined();
    nextCommit(env, "/money?x=1"); // commit : Next pousse l'entrée
    expect(renderState()).toEqual({ tab: "pay" });
    syncNavState();
    expect(env.history.state).toEqual({ __NA: true, [STATE_KEY]: { tab: "pay" } }); // clés de Next conservées
    expect(env.cur.url).toBe("/money?x=1"); // l'URL n'est pas touchée
    expect(renderState()).toEqual({ tab: "pay" });
  });
  it("A-2 : pendant le rendu d'une navigation douce SANS état, l'état de l'entrée de départ n'est jamais servi", () => {
    go("/fr/connexion"); env.entries[0].state = { __NA: true, usr: { redirectTo: "/compte" } };
    expect(renderState()).toEqual({ redirectTo: "/compte" });
    nav.push.mockImplementation(nextRender);
    navigateWithState({ router: nav, href: "/fr/creer-un-compte" });
    expect(env.history.state.usr).toEqual({ redirectTo: "/compte" }); // URL et entrée pas encore changées
    expect(renderState()).toBeNull(); // premier rendu de /fr/creer-un-compte
    nextCommit(env, "/fr/creer-un-compte");
    expect(renderState()).toBeNull();
  });
  it("requêtes non canoniques : l'arrivée est reconnue malgré la normalisation de useSearchParams (flag → flag=, %7e → ~)", () => {
    go("/formations/bouquets");
    nav.push.mockImplementation(nextRender);
    navigateWithState({ router: nav, href: "/money?flag&q=%7e", state: { tab: "pay" } });
    nav.search = new URLSearchParams("flag&q=%7e").toString();
    expect(renderState()).toEqual({ tab: "pay" });
    nextCommit(env, "/money?flag&q=%7e"); syncNavState();
    expect(renderState()).toEqual({ tab: "pay" });
  });
  it("même racine, arrivée ailleurs (redirection) : l'état est abandonné", () => {
    go("/formations/bouquets");
    nav.push.mockImplementation(() => nextPush(env)("/autre"));
    navigateWithState({ router: nav, href: "/money", state: { tab: "pay" } });
    syncNavState();
    expect(renderState()).toBeNull(); expect(env.history.state[STATE_KEY]).toBeUndefined();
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
  it("A-1 au niveau composant : la page d'arrivée lit l'état dans useState au premier rendu (navigation douce réelle : rendu puis commit)", () => {
    function First() { const l = useLocation(); const [first] = useState(l.state); return <output>{JSON.stringify(first)}</output>; }
    go("/fr/creer-un-compte"); nav.push.mockImplementation(nextRender);
    function Go() { const n = useNavigate(); return <button onClick={() => n("/connexion", { state: { mode: "partner" } })}>go</button>; }
    const { rerender } = render(<Go />);
    fireEvent.click(screen.getByText("go")); // préfixe de l'adaptateur : /fr/connexion, même racine
    expect(nav.push).toHaveBeenCalledWith("/fr/connexion");
    rerender(<First />); // Next rend la page d'arrivée, URL du navigateur inchangée
    expect(screen.getByRole("status").textContent).toBe('{"mode":"partner"}');
    act(() => { nextCommit(env, "/fr/connexion"); syncNavState(); });
    expect(env.history.state.usr).toEqual({ mode: "partner" });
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

describe("Lot 1 — page qui part pendant un rechargement complet", () => {
  it("après une navigation entre racines, la page qui part garde SON état et ses navigations suivantes sont ignorées", () => {
    go("/verifier", "hc_lang=fr"); env.entries[0].state = { __NA: true, usr: { email: "a@example.test", purpose: "login" } };
    env.location.reload = vi.fn(() => { env.reloads++; }); // rechargement lancé mais pas encore effectué
    const r = { push: vi.fn(), replace: vi.fn() };
    expect(navigateWithState({ router: r, href: "/dashboard", state: { justSignedIn: true } })).toBe("hard");
    expect(env.location.pathname).toBe("/fr/dashboard");
    expect(resolveNavState("/verifier", "", readNavState())).toEqual({ email: "a@example.test", purpose: "login" });
    expect(navigateWithState({ router: r, href: "/connexion" })).toBe("ignored");
    expect(navigateWithState({ router: r, href: "/connexion", state: { x: 1 } })).toBe("ignored");
    expect(r.push).not.toHaveBeenCalled(); expect(env.history.pushState).toHaveBeenCalledTimes(1);
    __afterReload();
    expect(resolveNavState("/fr/dashboard", "", readNavState())).toEqual({ justSignedIn: true });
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
    expect(env.history.pushState).toHaveBeenCalledWith({ __NA: true, usr: { email: "a@example.test", purpose: "login", redirectTo: "/", sendOtp: true } }, "", "/verifier");
    expect(env.location.reload).toHaveBeenCalled();
  });
  it("L-1 : /connexion ne demande plus le code avant le rechargement (la requête serait coupée)", () => {
    apiMock.otp = [];
    go("/fr/connexion"); render(<Providers><SignIn /></Providers>);
    const input = document.querySelector('input[type="email"]');
    fireEvent.change(input, { target: { value: "a@example.test" } }); fireEvent.submit(input.closest("form"));
    expect(apiMock.otp).toEqual([]);
  });
  it("L-1 : /verifier arrivé avec sendOtp demande le code UNE fois, puis retire le drapeau de l'entrée (F5 ne renvoie rien)", async () => {
    apiMock.otp = [];
    go("/verifier"); env.entries[0].state = { __NA: true, usr: { email: "l1@example.test", purpose: "login", redirectTo: "/", sendOtp: true } };
    render(<Providers><VerifyOtp /></Providers>);
    await act(async () => {});
    expect(apiMock.otp).toEqual([["l1@example.test", "email", "login"]]);
    expect(env.history.state.usr).toEqual({ email: "l1@example.test", purpose: "login", redirectTo: "/", sendOtp: false });
    expect(env.history.state.__NA).toBe(true); // clés de Next conservées
  });
  it("L-1 : /verifier sans sendOtp (F5, retour arrière, mot de passe oublié) n'envoie aucun code", async () => {
    apiMock.otp = [];
    go("/verifier"); env.entries[0].state = { __NA: true, usr: { email: "l1b@example.test", purpose: "reset_password", sendOtp: false } };
    render(<Providers><VerifyOtp /></Providers>);
    await act(async () => {});
    expect(apiMock.otp).toEqual([]);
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
