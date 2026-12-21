// M3 Phase 2 / M1 — adaptateur de navigation (Link, NavLink, useNavigate, Navigate) : préfixe de langue seulement sous /fr ou /en.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, renderHook } from "@testing-library/react";

const nav = { params: {}, pathname: "/", push: vi.fn(), replace: vi.fn(), back: vi.fn() };
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: nav.push, replace: nav.replace, back: nav.back, forward: vi.fn() }),
  usePathname: () => nav.pathname,
  useSearchParams: () => new URLSearchParams(""),
  useParams: () => nav.params,
}));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }) => <a href={href} {...rest}>{children}</a> }));

import { Link, NavLink, useNavigate, Navigate, useLocation } from "../src/port/router.jsx";

beforeEach(() => { nav.push.mockClear(); nav.replace.mockClear(); nav.back.mockClear(); });

describe("adaptateur de navigation — sous /en", () => {
  beforeEach(() => { nav.params = { lang: "en" }; nav.pathname = "/en/formations"; });
  it("préfixe les routes migrées et laisse les autres intactes", () => {
    render(<><Link to="/infos">a</Link><Link to="/formations/1?x=1#y">b</Link><Link to="/formations/-1">c</Link><Link to="/formations/bouquets">d</Link><Link to="/oauth-callback">e</Link><Link to="/app/money">f</Link><Link to="/app">i</Link><Link to={{ pathname: "/compte", search: "?t=1", hash: "#h" }}>g</Link></>);
    const h = (t) => screen.getByText(t).getAttribute("href");
    expect(h("a")).toBe("/en/infos"); expect(h("b")).toBe("/en/formations/1?x=1#y"); expect(h("c")).toBe("/formations/-1");
    expect(h("d")).toBe("/formations/bouquets"); expect(h("e")).toBe("/oauth-callback"); expect(h("f")).toBe("/app/money"); expect(h("i")).toBe("/app"); /* bascule : /app n'est plus migrée (redirigée vers « / ») */ expect(h("g")).toBe("/en/compte?t=1#h");
  });
  it("NavLink : l'état actif raisonne sans préfixe", () => {
    render(<><NavLink to="/formations">a</NavLink><NavLink to="/infos">b</NavLink><NavLink to="/formations" end>c</NavLink></>);
    expect(screen.getByText("a").getAttribute("aria-current")).toBe("page"); expect(screen.getByText("a").getAttribute("href")).toBe("/en/formations");
    expect(screen.getByText("b").getAttribute("aria-current")).toBeNull(); expect(screen.getByText("c").getAttribute("aria-current")).toBe("page");
  });
  it("useNavigate : préfixe, replace, retour arrière (-1) préservé", () => {
    const { result } = renderHook(() => useNavigate());
    result.current("/connexion"); result.current("/compte", { replace: true }); result.current("/money"); result.current(-1);
    expect(nav.push).toHaveBeenNthCalledWith(1, "/en/connexion"); expect(nav.replace).toHaveBeenCalledWith("/en/compte"); expect(nav.push).toHaveBeenNthCalledWith(2, "/money"); expect(nav.back).toHaveBeenCalledTimes(1);
  });
  it("Navigate et useLocation", () => {
    render(<Navigate to="/infos" replace />);
    expect(nav.replace).toHaveBeenCalledWith("/en/infos");
    const { result } = renderHook(() => useLocation());
    expect(result.current.pathname).toBe("/formations");
  });
});

describe("adaptateur de navigation — hors préfixe (routes historiques) : aucun changement", () => {
  beforeEach(() => { nav.params = {}; nav.pathname = "/app"; });
  it("ne préfixe rien", () => {
    render(<><Link to="/infos">a</Link><Link to="/formations/1">b</Link></>);
    expect(screen.getByText("a").getAttribute("href")).toBe("/infos"); expect(screen.getByText("b").getAttribute("href")).toBe("/formations/1");
    const { result } = renderHook(() => useNavigate()); result.current("/connexion");
    expect(nav.push).toHaveBeenCalledWith("/connexion");
  });
});
