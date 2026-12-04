// M3 Phase 2 / M1 — registre, proxy, adaptateur (parties pures), exclusions, intégrité des jetons (D-03), contrats de structure.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { proxy, config } from "../src/proxy.js";
import { ROUTES } from "../src/lib/routes-manifest.js";
import {
  LANGS, H_SLUGS, MIGRATED_ROUTES, PROXY_MATCHER, FORMATION_ID_PATTERN, FORMATION_REVALIDATE,
  isValidFormationId, matchMigrated, localizePath, stripLang, isExcludedFromLangRedirect,
} from "../src/lib/migrated-routes.js";
import { KEY_BY_SLUG } from "../src/port/data/hServicePages.js";
import { INVALID_FORMATION_ID_REWRITES } from "../next.config.mjs";

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const req = (url, headers = {}) => new NextRequest(new URL(url, "http://localhost:3000"), { headers });

describe("registre des routes migrées (contrats)", () => {
  it("les 14 slugs /h/:slug égalent exactement ceux des données (9 slugs + 5 alias)", () => {
    expect([...H_SLUGS].sort()).toEqual(Object.keys(KEY_BY_SLUG).sort());
    expect(H_SLUGS).toHaveLength(14);
  });
  it("le matcher littéral du proxy est strictement égal à celui du registre", () => {
    expect(config.matcher).toEqual(PROXY_MATCHER);
    expect(PROXY_MATCHER).toHaveLength(6);
  });
  it("chaque route migrée existe dans le manifeste et sous src/app/[lang] ; aucune page [lang] hors registre", () => {
    const manifest = new Set(ROUTES.filter((r) => r.kind === "page").map((r) => r.vite));
    for (const r of MIGRATED_ROUTES) expect(manifest.has(r.pattern), r.pattern).toBe(true);
    const found = [];
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === "page.jsx") found.push(p); } };
    walk(path.join(root, "src/app/[lang]"));
    const patterns = found.map((f) => "/" + path.relative(path.join(root, "src/app/[lang]"), path.dirname(f)).split(path.sep).filter((s) => !/^\(.*\)$/.test(s)).map((s) => s.replace(/^\[(\w+)\]$/, ":$1")).join("/")).sort();
    expect(patterns).toEqual(MIGRATED_ROUTES.map((r) => r.pattern).sort());
  });
  it("les pages /[lang] réutilisent les pages historiques (aucune copie) et celles-ci existent toujours dans (legacy)", () => {
    for (const [f, legacy] of [["(home)/infos"], ["(port)/formations"], ["(port)/connexion"], ["(port)/compte"], ["(port)/h/[slug]"], ["(port)/formations/[id]"]]) {
      expect(fs.existsSync(path.join(root, "src/app/(legacy)", legacy ?? f, "page.jsx")), f).toBe(true);
      expect(read(`src/app/[lang]/${f}/page.jsx`), f).toMatch(/@\/app\/\(legacy\)\//);
    }
  });
  it("paramètres provisoires N-3 : revalidate 3600 littéral dans la page ISR, ids 1-99 999", () => {
    expect(FORMATION_REVALIDATE).toBe(3600);
    expect(read("src/app/[lang]/(port)/formations/[id]/page.jsx")).toMatch(/export const revalidate = 3600;/);
    expect(read("src/app/[lang]/(port)/formations/[id]/page.jsx")).toMatch(/generateStaticParams\(\) \{ return \[\]; \}/);
    expect(read("src/app/[lang]/(port)/h/[slug]/page.jsx")).toMatch(/export const dynamicParams = false;/);
    for (const id of ["1", "5", "99999", "12345"]) expect(isValidFormationId(id), id).toBe(true);
    for (const id of ["0", "-1", "-5", "00001", "100000", "1e3", "1.5", "abc", "", " 1", "1 ", "١"]) expect(isValidFormationId(id), id).toBe(false);
    expect(FORMATION_ID_PATTERN.source).toBe("^[1-9][0-9]{0,4}$");
  });
  it("les ids négatifs de démonstration restent dans les données (non modifiées) et ne sont jamais préfixés (B-4)", () => {
    expect(read("src/port/data/courses.js")).toMatch(/id:\s*-1/);
    for (const n of [1, 2, 3, 4, 5]) expect(localizePath(`/formations/-${n}`, "en")).toBe(`/formations/-${n}`);
  });
});

describe("règle next.config : identifiants de formation hors format → 404 sans rendu (N-3, N-6b)", () => {
  const group = INVALID_FORMATION_ID_REWRITES[0].source.match(/:id\((.*)\)$/)[1];
  const invalid = new RegExp("^" + group + "$");
  it("le motif est le complément exact de FORMATION_ID_PATTERN", () => {
    const samples = ["0", "1", "5", "9", "10", "99999", "100000", "123456", "00001", "01", "-1", "-5", "abc", "1a", "a1", "1e3", "1.5", "bouquets", "inscription", "mon-bouquet", "%20", "١", "12345", "9999", "99998", "100001"];
    for (const x of samples) expect(invalid.test(x), x).toBe(!isValidFormationId(x));
    for (let n = 1; n <= 120000; n += 37) { const x = String(n); expect(invalid.test(x), x).toBe(!isValidFormationId(x)); }
  });
  it("règles : 2 entrées, destination inexistante ; aucune route historique du manifeste n'est interceptée (aucun changement des routes non migrées)", () => {
    expect(INVALID_FORMATION_ID_REWRITES).toHaveLength(2);
    expect(INVALID_FORMATION_ID_REWRITES[0].source.startsWith("/:lang(fr|en)/formations/:id(")).toBe(true);
    for (const r of INVALID_FORMATION_ID_REWRITES) expect(r.destination).toBe("/__id-formation-invalide");
    const unknownLang = new RegExp("^/(?!(?:fr|en)(?:/|$))[^/]+/formations/[^/]+$");
    const legacy = ROUTES.map((r) => r.vite.replace(/:\w+/g, "x1"));
    for (const p of legacy) { expect(unknownLang.test(p), p).toBe(false); expect(/^\/(fr|en)\/formations\//.test(p), p).toBe(false); }
    expect(unknownLang.test("/xx/formations/5")).toBe(true); expect(unknownLang.test("/fr/formations/5")).toBe(false);
  });
  it("les 4 pages SSG et /h/:slug déclarent dynamicParams = false (langue inconnue : 404 sans rendu ni cache)", () => {
    for (const f of ["(home)/infos", "(port)/formations", "(port)/connexion", "(port)/compte", "(port)/h/[slug]"]) expect(read(`src/app/[lang]/${f}/page.jsx`), f).toMatch(/export const dynamicParams = false;/);
    expect(read("src/app/[lang]/layout.jsx")).not.toMatch(/export const dynamicParams/); // au niveau layout il se propagerait à [id] (N-6a)
  });
});

describe("adaptateur : localizePath / stripLang", () => {
  const cases = [
    ["/infos", "fr", "/fr/infos"], ["/infos?x=1#a", "en", "/en/infos?x=1#a"], ["/formations", "en", "/en/formations"], ["/formations/1", "fr", "/fr/formations/1"],
    ["/formations/99999", "en", "/en/formations/99999"], ["/h/learning", "fr", "/fr/h/learning"], ["/connexion", "en", "/en/connexion"], ["/compte?tab=a", "fr", "/fr/compte?tab=a"],
    // non préfixés
    ["/formations/-1", "en", "/formations/-1"], ["/formations/0", "en", "/formations/0"], ["/formations/100000", "en", "/formations/100000"],
    ["/formations/bouquets", "en", "/formations/bouquets"], ["/formations/bouquets?plan=equipe#equipe", "en", "/formations/bouquets?plan=equipe#equipe"],
    ["/h/inconnu", "en", "/h/inconnu"], ["/", "en", "/"], ["/app", "fr", "/app"], ["/oauth-callback?code=a", "en", "/oauth-callback?code=a"], ["/qr/EX-1", "fr", "/qr/EX-1"],
    ["/api/v1/x", "en", "/api/v1/x"], ["/uploads/a.png", "en", "/uploads/a.png"], ["https://example.com/infos", "en", "https://example.com/infos"], ["//example.com/infos", "en", "//example.com/infos"],
    ["mailto:a@b.c", "en", "mailto:a@b.c"], ["tel:+260", "en", "tel:+260"], ["#explorer", "en", "#explorer"], ["infos", "en", "infos"], ["?a=1", "en", "?a=1"],
    ["/fr/infos", "en", "/fr/infos"], // jamais de double préfixe
    ["/infos", "xx", "/infos"], ["/infos", undefined, "/infos"],
  ];
  it.each(cases)("localizePath(%s, %s) = %s", (p, l, expected) => { expect(localizePath(p, l)).toBe(expected); });
  it("stripLang", () => {
    expect(stripLang("/fr/formations/1")).toBe("/formations/1"); expect(stripLang("/en")).toBe("/"); expect(stripLang("/formations")).toBe("/formations"); expect(stripLang("/french")).toBe("/french");
  });
  it("contrat sur TOUTES les routes du manifeste : migrée valide → préfixée ; toute autre → inchangée", () => {
    const sample = (v) => v.replace(/:slug$/, "learning").replace(/:id$/, "1").replace(/:\w+/g, "x1");
    const all = ROUTES.filter((r) => r.kind === "page" || r.kind === "temporary"); // 94 pages + « / » temporaire = les 95 routes
    expect(all.length).toBe(95);
    const pilots = new Set(MIGRATED_ROUTES.map((r) => r.pattern));
    let prefixed = 0;
    for (const r of ROUTES) for (const lang of LANGS) {
      const p = sample(r.vite);
      const out = localizePath(p, lang);
      if (r.kind === "page" && pilots.has(r.vite)) { expect(out, r.vite).toBe(`/${lang}${p}`); if (lang === "fr") prefixed++; } else expect(out, r.vite).toBe(p);
    }
    expect(prefixed).toBe(6);
  });
  it("les liens du code source ne contiennent aucun préfixe de langue codé en dur", () => {
    const hits = [];
    const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.jsx?$/.test(e.name) && /["'`]\/(fr|en)\//.test(fs.readFileSync(p, "utf8"))) hits.push(path.relative(root, p)); } };
    walk(path.join(root, "src/port"));
    expect(hits).toEqual([]);
  });
});

describe("proxy de langue (unitaire)", () => {
  const loc = (res) => res.headers.get("location");
  it("redirige une URL pilote nue vers /{lang} en 307 sans cookie créé, avec en-têtes de cache", () => {
    const r = proxy(req("/formations/1", { "accept-language": "en-US,en;q=0.9" }));
    expect(r.status).toBe(307); expect(loc(r)).toBe("http://localhost:3000/en/formations/1");
    expect(r.headers.get("cache-control")).toBe("private, no-store"); expect(r.headers.get("vary")).toBe("Cookie, Accept-Language");
    expect(r.headers.get("set-cookie")).toBeNull();
  });
  it("règle de langue : cookie existant > Accept-Language > fr", () => {
    expect(loc(proxy(req("/infos", { cookie: "hc_lang=en", "accept-language": "fr" })))).toBe("http://localhost:3000/en/infos");
    expect(loc(proxy(req("/infos", { cookie: "hc_lang=de", "accept-language": "en" })))).toBe("http://localhost:3000/en/infos");
    expect(loc(proxy(req("/infos", { "accept-language": "de" })))).toBe("http://localhost:3000/fr/infos");
    expect(loc(proxy(req("/infos")))).toBe("http://localhost:3000/fr/infos");
  });
  it("paramètre invalide : non redirigé (NextResponse.next, aucun en-tête de redirection)", () => {
    for (const p of ["/h/inconnu", "/formations/0", "/formations/100000", "/formations/00001"]) {
      const r = proxy(req(p, { "accept-language": "en" }));
      expect(r.status, p).toBe(200); expect(r.headers.get("location"), p).toBeNull(); expect(r.headers.get("x-middleware-next"), p).toBe("1");
    }
  });
  it("exclusions obligatoires : jamais de redirection, même si le matcher était élargi", () => {
    for (const p of ["/api/v1/auth", "/api/geo", "/uploads/a.png", "/_next/static/x.js", "/oauth-callback", "/qr/EX-1", "/qr/abc", "/favicon.ico", "/robots.txt", "/sitemap.xml", "/manifest.webmanifest", "/infos.json"]) {
      expect(isExcludedFromLangRedirect(p), p).toBe(true);
      const r = proxy(req(p, { "accept-language": "en" }));
      expect(r.headers.get("location"), p).toBeNull(); expect(r.headers.get("cache-control"), p).toBeNull();
    }
  });
  it("aucun motif du matcher ne couvre les routes exclues, « / », /fr, /en ni les routes non pilotes", () => {
    const toRe = (m) => new RegExp("^" + m.replace(/:(\w+)\(([^)]*)\)/g, "(?:$2)").replace(/:\w+/g, "[^/]+") + "$");
    const res = PROXY_MATCHER.map(toRe);
    const hit = (p) => res.some((re) => re.test(p));
    for (const p of ["/", "/fr", "/en", "/app", "/oauth-callback", "/qr/EX-1", "/api/v1/x", "/uploads/a.png", "/_next/x", "/formations/bouquets", "/formations/inscription", "/formations/-1", "/formations/mon-bouquet", "/money", "/fr/infos", "/en/formations/1"]) expect(hit(p), p).toBe(false);
    for (const p of ["/infos", "/h/learning", "/formations", "/formations/12", "/connexion", "/compte"]) expect(hit(p), p).toBe(true);
  });
  it("le proxy ne lit ni session ni jeton (aucune décision d'accès)", () => {
    const s = read("src/proxy.js").replace(/\/\/.*$/gm, "");
    expect(s).not.toMatch(/refresh_token|authorization|session|token|access\./i);
  });
});

describe("intégrité des jetons et paramètres (D-03) — jetons SYNTHÉTIQUES", () => {
  const raws = [
    "?token=a%2Bb%2F%3D&state=x&x=1&x=2", "?t=a+b&u=%20&u=%2B", "?code=AbC-1_2.3~4&redirect=%2Fapp%3Fa%3D1%26b%3D2", "?a=%E2%82%AC&b=%c3%a9&c=%25",
    "?empty=&=novalue&flag", "?x=1&&y=2", "?plan=equipe", "?t=" + "A".repeat(900),
  ];
  for (const base of ["/connexion", "/compte", "/infos", "/formations", "/formations/5", "/h/learning"]) {
    it(`${base} : la requête de Location est identique octet pour octet`, () => {
      for (const q of raws) {
        const r = proxy(req(base + q, { "accept-language": "en" }));
        expect(r.status).toBe(307);
        const location = r.headers.get("location");
        expect(location.slice(location.indexOf("?")), q).toBe(q);
        expect(location.startsWith(`http://localhost:3000/en${base}?`)).toBe(true);
      }
    });
  }
  it("sans requête : aucun « ? » ajouté ; l'ancre n'est jamais envoyée au serveur (le navigateur la conserve)", () => {
    expect(proxy(req("/connexion", { "accept-language": "fr" })).headers.get("location")).toBe("http://localhost:3000/fr/connexion");
  });
});
