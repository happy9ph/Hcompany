// M3 Phase 2 / M2-B1 — routes à jeton ou code (D-03, D-B1 : servies SANS préfixe, hors matcher, hors proxy).
// Tests de contrat purs (aucun serveur) : registre, matcher, proxy, adaptateur, redirections next.config, structure des pages.
// La preuve HTTP réelle et en navigateur (requête brute, octet pour octet) est dans scripts/verify-m2b.mjs.
// Jetons SYNTHÉTIQUES uniquement.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { proxy, config } from "../src/proxy.js";
import { ROUTES } from "../src/lib/routes-manifest.js";
import { MIGRATED_ROUTES, PROXY_MATCHER, matchMigrated, localizePath, isExcludedFromLangRedirect, LANGS } from "../src/lib/migrated-routes.js";
import nextConfig, { REDIRECTS } from "../next.config.mjs";

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const exists = (p) => fs.existsSync(path.join(root, p));
const req = (url, headers = {}) => new NextRequest(new URL(url, "http://localhost:3000"), { headers });

// Les six routes M2-B et la route sœur /qr/:code (D-B6), avec leur fichier de page Next.
const M2B_ROUTES = [
  { path: "/demande-partenariat", page: "src/app/(legacy)/(port)/demande-partenariat/page.jsx", port: "@/port/pages/PartnerApply.jsx" },
  { path: "/connexion-qr", page: "src/app/(legacy)/(port)/connexion-qr/page.jsx", port: "@/port/pages/qr/QrLogin.jsx" },
  { path: "/scanner", page: "src/app/(legacy)/(port)/scanner/page.jsx", port: "@/port/pages/qr/QrScan.jsx" },
  { path: "/qr/ABCDEFGH12", page: "src/app/(legacy)/(port)/qr/[code]/page.jsx", port: "@/port/pages/qr/QrScan.jsx" },
  { path: "/verifier", page: "src/app/(legacy)/(port)/verifier/page.jsx", port: "@/components/auth/VerifierPage.jsx" }, // 2026-12-21 : page redessinée (même logique que VerifyOtp.jsx)
  { path: "/mot-de-passe-oublie", page: "src/app/(legacy)/(port)/mot-de-passe-oublie/page.jsx", port: "@/port/pages/auth/ForgotPassword.jsx" },
  { path: "/nouveau-mot-de-passe", page: "src/app/(legacy)/(auth)/nouveau-mot-de-passe/page.jsx", port: "@/port/pages/auth/NewPassword.jsx" }, // lot 2 (D-B4) : vraie page
];
// Formes de requête de la preuve E-a (M1) : encodages, répétitions, valeurs vides, jeton long.
const RAWS = [
  "?token=a%2Bb%2F%3D&state=x&x=1&x=2", "?t=a+b&u=%20&u=%2B", "?code=AbC-1_2.3~4&redirect=%2Fapp%3Fa%3D1%26b%3D2", "?a=%E2%82%AC&b=%c3%a9&c=%25",
  "?empty=&=novalue&flag", "?x=1&&y=2", "?a=%2b&b=%2f&c=%3d", "?q=%7e%7E~", "?k=a%20b+c", "?z=%00%0a", "?token=" + "A".repeat(900), "?token=SYNTH-tok_1.2~3",
];

describe("M2-B1 — routes à jeton hors registre, hors matcher (D-03, D-B1)", () => {
  it("aucune route M2-B n'est migrée ni dans le matcher ; le matcher reste celui de M2-A moins /app (19 motifs)", () => {
    expect(config.matcher).toEqual(PROXY_MATCHER);
    expect(PROXY_MATCHER).toHaveLength(19);
    for (const { path: p } of M2B_ROUTES) {
      expect(matchMigrated(p), p).toBeNull();
      const seg = p.split("/")[1];
      expect(PROXY_MATCHER.some((m) => m.includes(seg)), `${seg} dans le matcher`).toBe(false);
      expect(MIGRATED_ROUTES.some((r) => r.re.test(p)), p).toBe(false);
    }
  });
  it("/qr/ reste une exclusion défensive du proxy et de l'adaptateur", () => {
    expect(isExcludedFromLangRedirect("/qr/ABCDEFGH12")).toBe(true);
  });
  it("le manifeste les garde sans préfixe (vite = next)", () => {
    for (const p of ["/demande-partenariat", "/connexion-qr", "/scanner", "/qr/:code", "/verifier", "/mot-de-passe-oublie", "/nouveau-mot-de-passe"]) {
      const r = ROUTES.find((x) => x.vite === p);
      expect(r, p).toBeTruthy();
      expect(r.next).toBe(p);
    }
  });
  it("aucune redirection next.config ne vise ces routes", () => {
    expect(nextConfig.redirects).toBeTypeOf("function");
    for (const { path: p } of M2B_ROUTES) for (const r of REDIRECTS) {
      expect(p.startsWith(r.source.replace(/\/:.*$/, "")) && r.source !== "/partenaires", `${r.source} -> ${p}`).toBe(false);
    }
  });
});

describe("M2-B1 — le proxy laisse passer la requête sans la lire ni la réécrire", () => {
  for (const { path: p } of M2B_ROUTES) {
    it(`${p} : pas de redirection, pas de réécriture, pour les ${RAWS.length} formes de requête`, () => {
      for (const q of RAWS) for (const al of ["fr", "en", "de"]) {
        const r = proxy(req(p + q, { "accept-language": al, cookie: "hc_lang=en" }));
        expect(r.headers.get("location"), p + q).toBeNull();
        expect(r.headers.get("x-middleware-rewrite"), p + q).toBeNull();
        expect(r.headers.get("x-middleware-next"), p + q).toBe("1");
        expect(r.headers.get("set-cookie")).toBeNull();
      }
    });
  }
});

describe("M2-B1 — l'adaptateur ne préfixe jamais ces routes, depuis aucune langue", () => {
  for (const { path: p } of M2B_ROUTES) {
    it(`${p} : href inchangé (requête et ancre comprises)`, () => {
      for (const q of RAWS) for (const lang of [...LANGS, undefined]) {
        expect(localizePath(p + q + "#frag", lang)).toBe(p + q + "#frag");
        expect(localizePath(p, lang)).toBe(p);
      }
    });
  }
});

describe("M2-B1 — structure des pages (état documenté au 7 déc. 2026)", () => {
  it("chaque route a sa page sous (legacy) et AUCUNE sous app/fr ou app/en", () => {
    for (const { path: p, page } of M2B_ROUTES) {
      expect(exists(page), page).toBe(true);
      const seg = p.split("/")[1];
      for (const lang of LANGS) {
        expect(exists(`src/app/${lang}/(port)/${seg}`), `${lang}/${seg}`).toBe(false);
        expect(exists(`src/app/${lang}/${seg}`), `${lang}/${seg}`).toBe(false);
      }
    }
  });
  it("les pages portées importent la page Vite telle quelle, /nouveau-mot-de-passe compris (lot 2, D-B4)", () => {
    for (const { page, port } of M2B_ROUTES) {
      const s = read(page);
      expect(s, page).toContain(`from "${port}"`);
      expect(s, page).not.toMatch(/PageRenderer/);
    }
  });
  it("le jeton d'invitation n'est lu que par useSearchParams().get(\"token\") ; aucune page M2-B n'écrit dans l'URL ni ne lit redirectTo depuis l'URL", () => {
    const pa = read("src/port/pages/PartnerApply.jsx");
    expect(pa).toMatch(/params\.get\("token"\)/);
    for (const f of ["src/port/pages/PartnerApply.jsx", "src/port/pages/qr/QrLogin.jsx", "src/port/pages/qr/QrScan.jsx", "src/port/pages/auth/VerifyOtp.jsx", "src/port/pages/auth/ForgotPassword.jsx", "src/port/pages/auth/NewPassword.jsx", "src/port/pages/auth/SignIn.jsx", "src/components/auth/VerifierPage.jsx", "src/components/auth/ConnexionPage.jsx"]) {
      const s = read(f);
      expect(s, f).not.toMatch(/setSearchParams|setParams\(|history\.(push|replace)State|location\.(assign|replace|href\s*=)/);
      expect(s, f).not.toMatch(/get\("redirect/);
    }
  });
  it("le secret du QR ne passe jamais par l'URL (corps POST seulement)", () => {
    const s = read("src/port/pages/qr/QrLogin.jsx");
    expect(s).toMatch(/api\.qr\.poll\(session\.code, session\.secret\)/);
    expect(s).not.toMatch(/secret\}?`|\?secret=|\/\$\{session\.secret\}/);
  });
});
