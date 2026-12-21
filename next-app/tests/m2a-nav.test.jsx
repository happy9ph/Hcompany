// M2-A / T6 — adaptateur de liens des composants de la Phase 1 (LocalLink, NavLink, coques) : préfixe de langue seulement sous /fr ou /en,
// seulement vers une route migrée ; aucun double préfixe ; état actif calculé sans préfixe ; aucun lien codé en dur vers /fr|/en.
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { render, screen } from "@testing-library/react";

const nav = { pathname: "/" };
vi.mock("next/navigation", () => ({ usePathname: () => nav.pathname, useRouter: () => ({ push: vi.fn(), replace: vi.fn() }), useSearchParams: () => new URLSearchParams("") }));
vi.mock("next/link", () => ({ default: ({ href, children, ...rest }) => <a href={href} {...rest}>{children}</a> }));

import LocalLink from "../src/components/LocalLink.jsx";
import NavLink from "../src/components/NavLink.jsx";
import { CONSOLE_NAV, SITE_NAV, FOOTER_NAV, APP_NAV } from "../src/lib/nav.js";
import { localizePath } from "../src/lib/migrated-routes.js";

const TARGETS = ["/app", "/dashboard", "/agent", "/admin", "/settings", "/confidentialite", "/conditions", "/infos", "/connexion", "/formations",
  "/app/money", "/money", "/demande-partenariat", "/shopping", "/fr/infos", "https://example.com/x", "#a", "/services/design", "/services/inconnu", "/partenaires/h-learning"];
const hrefOf = (t) => screen.getByText(t).closest("a").getAttribute("href");

describe("LocalLink", () => {
  for (const [lang, where] of [["fr", "/fr/dashboard"], ["en", "/en/settings"], [undefined, "/dashboard"], [undefined, "/app/money"]]) {
    it(`sous ${where} : href = localizePath(href, ${lang})`, () => {
      nav.pathname = where;
      render(<>{TARGETS.map((t) => <LocalLink key={t} href={t}>{t}</LocalLink>)}</>);
      for (const t of TARGETS) expect(hrefOf(t), t).toBe(localizePath(t, lang));
      if (lang) { expect(hrefOf("/app")).toBe("/app"); expect(hrefOf("/dashboard")).toBe(`/${lang}/dashboard`); expect(hrefOf("/app/money")).toBe("/app/money"); expect(hrefOf("/fr/infos")).toBe("/fr/infos"); expect(hrefOf("/demande-partenariat")).toBe("/demande-partenariat"); }
      else for (const t of TARGETS) expect(hrefOf(t), t).toBe(t);
    });
  }
});

describe("NavLink", () => {
  beforeEach(() => { nav.pathname = "/en/dashboard"; });
  it("préfixe les entrées migrées du menu console et calcule l'état actif sans le préfixe", () => {
    render(<>{CONSOLE_NAV.map((n) => <NavLink key={n.href} href={n.href} exact>{n.label}</NavLink>)}</>);
    for (const n of CONSOLE_NAV) expect(hrefOf(n.label)).toBe(`/en${n.href}`);
    expect(screen.getByText("Partenaire").closest("a").getAttribute("aria-current")).toBe("page");
    expect(screen.getByText("Agent").closest("a").getAttribute("aria-current")).toBeNull();
  });
  it("les menus de l'application, du site et du pied de page : seules les routes migrées sont préfixées", () => {
    nav.pathname = "/fr/settings";
    const all = [...SITE_NAV, ...FOOTER_NAV, ...APP_NAV];
    render(<>{all.map((n, i) => <NavLink key={i} href={n.href}>{`${n.label}#${i}`}</NavLink>)}</>);
    all.forEach((n, i) => expect(hrefOf(`${n.label}#${i}`), n.href).toBe(localizePath(n.href, "fr")));
  });
});

describe("structure", () => {
  const root = process.cwd();
  it("aucun composant de src/components n'importe next/link directement (sauf l'adaptateur)", () => {
    const hits = [];
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.jsx?$/.test(e.name) && /from "next\/link"/.test(fs.readFileSync(p, "utf8"))) hits.push(path.relative(root, p)); } };
    walk(path.join(root, "src/components"));
    expect(hits).toEqual(["src/components/LocalLink.jsx"]);
  });
  it("aucun lien codé en dur vers /fr/ ou /en/ dans src/components", () => {
    const hits = [];
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.jsx?$/.test(e.name) && /["'`]\/(fr|en)\//.test(fs.readFileSync(p, "utf8"))) hits.push(path.relative(root, p)); } };
    walk(path.join(root, "src/components"));
    expect(hits).toEqual([]);
  });
});
