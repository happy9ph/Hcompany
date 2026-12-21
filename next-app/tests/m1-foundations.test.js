// M3 Phase 2 / M1 — registre, proxy, adaptateur (parties pures), exclusions, intégrité des jetons (D-03), contrats de structure.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { NextRequest } from "next/server";
import { proxy, config } from "../src/proxy.js";
import { ROUTES } from "../src/lib/routes-manifest.js";
import {
  LANGS, H_SLUGS, SERVICE_SLUGS, PARTNER_SLUGS, SERVICE_MATCHER, PARTNER_MATCHER, MIGRATED_ROUTES, PROXY_MATCHER, INVALID_FORMATION_ID_MATCHER, INVALID_FORMATION_ID_DESTINATION, isInvalidFormationPath, FORMATION_ID_PATTERN, FORMATION_REVALIDATE,
  isValidFormationId, matchMigrated, localizePath, stripLang, isExcludedFromLangRedirect,
} from "../src/lib/migrated-routes.js";
import { KEY_BY_SLUG } from "../src/port/data/hServicePages.js";
import { SERVICES_META } from "../src/port/data/services.js";
import { PARTNER_META } from "../src/port/data/partners.js";
import nextConfig from "../next.config.mjs";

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
    expect(PROXY_MATCHER).toHaveLength(19); // bascule 21 déc. 2026 : /app retirée (redirigée vers « / ») ; 6 routes pilotes + /interpretation (M2-A T1) + 5 pages publiques (M2-A T2) + 2 listes fermées (M2-A T3) + 5 coques/pages restreintes (M2-A T5) + identifiants de formation invalides sous /fr|/en (ex-rewrite E-b n°1)
  });
  it("chaque route migrée existe dans le manifeste et sous src/app/fr ET src/app/en ; aucune page hors registre ; plus de segment [lang]", () => {
    const manifest = new Set(ROUTES.filter((r) => r.kind === "page").map((r) => r.vite));
    for (const r of MIGRATED_ROUTES) expect(manifest.has(r.pattern), r.pattern).toBe(true);
    expect(fs.existsSync(path.join(root, "src/app/[lang]"))).toBe(false); // M1 corrective : dossiers statiques par langue
    for (const lang of LANGS) {
      const found = [];
      const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (e.name === "page.jsx") found.push(p); } };
      walk(path.join(root, "src/app", lang));
      const patterns = found.map((f) => "/" + path.relative(path.join(root, "src/app", lang), path.dirname(f)).split(path.sep).filter((s) => !/^\(.*\)$/.test(s)).map((s) => s.replace(/^\[(\w+)\]$/, ":$1")).join("/")).sort();
      expect(patterns, lang).toEqual(MIGRATED_ROUTES.map((r) => r.pattern).sort());
    }
  });
  it("les dossiers fr et en sont identiques au nom de la langue près (aucune dérive entre langues)", () => {
    const files = (d) => { const out = []; const walk = (x) => { for (const e of fs.readdirSync(x, { withFileTypes: true })) { const p = path.join(x, e.name); if (e.isDirectory()) walk(p); else out.push(path.relative(path.join(root, "src/app", d), p)); } }; walk(path.join(root, "src/app", d)); return out.sort(); };
    expect(files("en")).toEqual(files("fr"));
    for (const f of files("fr")) {
      const norm = (l) => read(`src/app/${l}/${f}`).replace(new RegExp(`const lang = "${l}"`, "g"), "const lang = LANG").replace(new RegExp(`sous /${l}/`, "g"), "sous /LANG/").replace(new RegExp(`: /${l}/`, "g"), ": /LANG/");
      expect(norm("en"), f).toBe(norm("fr"));
    }
  });
  it("les pages /fr et /en réutilisent les pages historiques (aucune copie) et celles-ci existent toujours dans (legacy)", () => {
    for (const lang of LANGS) for (const [f, legacy] of [["(home)/infos"], ["(port)/formations"], ["(port)/connexion"], ["(port)/compte"], ["(port)/h/[slug]"], ["(port)/formations/[id]"]]) {
      expect(fs.existsSync(path.join(root, "src/app/(legacy)", legacy ?? f, "page.jsx")), f).toBe(true);
      expect(read(`src/app/${lang}/${f}/page.jsx`), f).toMatch(/@\/app\/\(legacy\)\//);
    }
  });
  it("paramètres provisoires N-3 : revalidate 3600 littéral dans la page ISR, ids 1-99 999", () => {
    expect(FORMATION_REVALIDATE).toBe(3600);
    for (const lang of LANGS) {
      expect(read(`src/app/${lang}/(port)/formations/[id]/page.jsx`)).toMatch(/export const revalidate = 3600;/);
      expect(read(`src/app/${lang}/(port)/formations/[id]/page.jsx`)).toMatch(/generateStaticParams\(\) \{ return \[\]; \}/);
      expect(read(`src/app/${lang}/(port)/h/[slug]/page.jsx`)).toMatch(/export const dynamicParams = false;/);
    }
    for (const id of ["1", "5", "99999", "12345"]) expect(isValidFormationId(id), id).toBe(true);
    for (const id of ["0", "-1", "-5", "00001", "100000", "1e3", "1.5", "abc", "", " 1", "1 ", "١"]) expect(isValidFormationId(id), id).toBe(false);
    expect(FORMATION_ID_PATTERN.source).toBe("^[1-9][0-9]{0,4}$");
  });
  it("les ids négatifs de démonstration restent dans les données (non modifiées) et ne sont jamais préfixés (B-4)", () => {
    expect(read("src/port/data/courses.js")).toMatch(/id:\s*-1/);
    for (const n of [1, 2, 3, 4, 5]) expect(localizePath(`/formations/-${n}`, "en")).toBe(`/formations/-${n}`);
  });
});

describe("identifiants de formation hors format → 404 sans rendu ni cache, par le proxy (N-3, N-6b ; ex-rewrites E-b)", () => {
  const group = INVALID_FORMATION_ID_MATCHER.match(/:id\((.*)\)$/)[1];
  const invalid = new RegExp("^" + group + "$");
  it("le motif est le complément exact de FORMATION_ID_PATTERN", () => {
    const samples = ["0", "1", "5", "9", "10", "99999", "100000", "123456", "00001", "01", "-1", "-5", "abc", "1a", "a1", "1e3", "1.5", "bouquets", "inscription", "mon-bouquet", "%20", "١", "12345", "9999", "99998", "100001"];
    for (const x of samples) expect(invalid.test(x), x).toBe(!isValidFormationId(x));
    for (let n = 1; n <= 120000; n += 37) { const x = String(n); expect(invalid.test(x), x).toBe(!isValidFormationId(x)); }
  });
  it("next.config.mjs ne déclare plus aucun rewrite regex de formation (seuls /api/v1 et /uploads, et seulement si API_ORIGIN est valide)", async () => {
    const rw = await nextConfig.rewrites();
    for (const r of rw) expect(r.source, r.source).toMatch(/^\/(api\/v1|uploads)\//);
    expect(read("next.config.mjs")).not.toMatch(/__id-formation-invalide|INVALID_FORMATION_ID_REWRITES/);
  });
  it("le proxy réécrit vers une route inexistante tout id invalide sous /fr|/en, sans cookie, quelle que soit la casse de la langue", () => {
    for (const lang of ["fr", "en", "FR", "Fr", "EN", "eN"]) for (const id of ["0", "00001", "100000", "-1", "abc", "bouquets", "1.5", "%20"]) {
      const p = `/${lang}/formations/${id}`;
      expect(isInvalidFormationPath(p), p).toBe(true);
      const r = proxy(req(p));
      expect(r.headers.get("x-middleware-rewrite"), p).toBe("http://localhost:3000" + INVALID_FORMATION_ID_DESTINATION);
      expect(r.headers.get("location"), p).toBeNull(); expect(r.headers.get("set-cookie"), p).toBeNull();
    }
    for (const id of ["1", "5", "12", "99999", "12345"]) { expect(isInvalidFormationPath(`/fr/formations/${id}`), id).toBe(false); expect(isInvalidFormationPath(`/en/formations/${id}`), id).toBe(false); }
    expect(isInvalidFormationPath("/xx/formations/abc")).toBe(false); // langue inconnue : aucun dossier, 404 natif
    expect(isInvalidFormationPath("/fr/formations/1/extra")).toBe(false);
  });
  it("aucune route historique du manifeste n'est interceptée (aucun changement des routes non migrées)", () => {
    const legacy = ROUTES.map((r) => r.vite.replace(/:\w+/g, "x1"));
    for (const p of legacy) { expect(isInvalidFormationPath(p), p).toBe(false); expect(/^\/(fr|en)\/formations\//i.test(p), p).toBe(false); }
  });
  it("aucun dossier de langue dynamique : le layout de langue ne lit pas params et ne déclare pas dynamicParams", () => {
    for (const lang of LANGS) { const l = read(`src/app/${lang}/layout.jsx`); expect(l).not.toMatch(/export const dynamicParams|await params/); expect(l).toMatch(new RegExp(`const lang = "${lang}"`)); }
  });
});

describe("adaptateur : localizePath / stripLang", () => {
  const cases = [
    ["/infos", "fr", "/fr/infos"], ["/infos?x=1#a", "en", "/en/infos?x=1#a"], ["/formations", "en", "/en/formations"], ["/formations/1", "fr", "/fr/formations/1"],
    ["/formations/99999", "en", "/en/formations/99999"], ["/h/learning", "fr", "/fr/h/learning"], ["/connexion", "en", "/en/connexion"], ["/compte?tab=a", "fr", "/fr/compte?tab=a"],
    // non préfixés
    ["/formations/-1", "en", "/formations/-1"], ["/formations/0", "en", "/formations/0"], ["/formations/100000", "en", "/formations/100000"],
    ["/formations/bouquets", "en", "/formations/bouquets"], ["/formations/bouquets?plan=equipe#equipe", "en", "/formations/bouquets?plan=equipe#equipe"],
    ["/h/inconnu", "en", "/h/inconnu"], ["/", "en", "/"], ["/app", "fr", "/app"], ["/app/money", "fr", "/app/money"], ["/app/factures?x=1", "en", "/app/factures?x=1"], ["/oauth-callback?code=a", "en", "/oauth-callback?code=a"], ["/qr/EX-1", "fr", "/qr/EX-1"],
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
    // valeur VALIDE de l'exemple par route à liste fermée (M2-A T3 : /services et /partenaires ont leur propre liste ; /h garde « learning »)
    const SAMPLE_SLUG = { "/services/:slug": SERVICE_SLUGS[0], "/partenaires/:slug": PARTNER_SLUGS[0] };
    const sample = (v) => v.replace(/:slug$/, SAMPLE_SLUG[v] ?? "learning").replace(/:id$/, "1").replace(/:\w+/g, "x1");
    const all = ROUTES.filter((r) => r.kind === "page" || r.kind === "temporary"); // bascule : « / » devient une page, /app une redirection → 94
    expect(all.length).toBe(94);
    const pilots = new Set(MIGRATED_ROUTES.map((r) => r.pattern));
    let prefixed = 0;
    for (const r of ROUTES) for (const lang of LANGS) {
      const p = sample(r.vite);
      const out = localizePath(p, lang);
      if ((r.kind === "page" || r.kind === "layout") && pilots.has(r.vite)) { expect(out, r.vite).toBe(`/${lang}${p}`); if (lang === "fr" && r.kind === "page") prefixed++; } else expect(out, r.vite).toBe(p); // M2-A T5 : l'entrée « layout » de /app partage l'URL de la page
    }
    expect(prefixed).toBe(18); // 6 pilotes M1 + /interpretation (M2-A T1) + 5 pages publiques (M2-A T2) + 2 listes fermées (M2-A T3) + 4 (M2-A T5, sans /app depuis la bascule)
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
    // Conversion d'un motif Next en RegExp (groupes imbriqués pris en charge) ; comme Next, la comparaison est insensible à la casse.
    const toRe = (m) => {
      let out = "", i = 0;
      while (i < m.length) {
        if (m[i] === ":") {
          let j = i + 1; while (/\w/.test(m[j] ?? "")) j++;
          if (m[j] === "(") { let d = 0, k = j; for (; k < m.length; k++) { if (m[k] === "(") d++; else if (m[k] === ")" && --d === 0) break; } out += "(?:" + m.slice(j + 1, k) + ")"; i = k + 1; } else { out += "[^/]+"; i = j; }
        } else { out += m[i]; i++; }
      }
      return new RegExp("^" + out + "$", "i");
    };
    const res = PROXY_MATCHER.map(toRe);
    const hit = (p) => res.some((re) => re.test(p));
    for (const p of ["/", "/fr", "/en", "/app", "/app/money", "/app/factures", "/app/x/y", "/apps", "/dashboard/x", "/admin/x", "/agents", "/settings/x", "/oauth-callback", "/qr/EX-1", "/api/v1/x", "/uploads/a.png", "/_next/x", "/formations/bouquets", "/formations/inscription", "/formations/-1", "/formations/mon-bouquet", "/money", "/services/inconnu", "/services/design/x", "/partenaires/h-learning", "/partenaires/inconnu", "/fr/services/design", "/fr/infos", "/en/formations/1", "/en/formations/99999", "/fr/formations"]) expect(hit(p), p).toBe(false);
    for (const p of ["/infos", "/h/learning", "/formations", "/formations/12", "/connexion", "/compte", "/interpretation", "/confidentialite", "/conditions", "/creer-un-compte", "/bienvenue", "/partenaires/u-study", "/services/design", "/partenaires/lukondo", "/dashboard", "/settings", "/admin", "/agent", "/fr/formations/abc", "/en/formations/0", "/fr/formations/100000"]) expect(hit(p), p).toBe(true);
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
  for (const base of ["/connexion", "/compte", "/infos", "/formations", "/formations/5", "/h/learning", "/interpretation", "/confidentialite", "/conditions", "/creer-un-compte", "/bienvenue", "/partenaires/u-study", "/services/maintenance", "/partenaires/confismila"]) {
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

describe("M2-A / T1 — /interpretation (première route du lot transversal)", () => {
  it("est migrée : redirigée en 307 sans cookie, préfixée par l'adaptateur, jamais ailleurs", () => {
    expect(matchMigrated("/interpretation")?.pattern).toBe("/interpretation");
    expect(matchMigrated("/interpretation/x")).toBeNull();
    expect(localizePath("/interpretation", "fr")).toBe("/fr/interpretation");
    expect(localizePath("/interpretation?a=1#b", "en")).toBe("/en/interpretation?a=1#b");
    const r = proxy(req("/interpretation", { "accept-language": "en" }));
    expect(r.status).toBe(307);
    expect(r.headers.get("location")).toBe("http://localhost:3000/en/interpretation");
    expect(r.headers.get("cache-control")).toBe("private, no-store");
    expect(r.headers.get("set-cookie")).toBeNull();
  });
  it("les pages fr et en réexportent la page historique inchangée (contenu non modifié)", () => {
    for (const lang of LANGS) expect(read(`src/app/${lang}/(port)/interpretation/page.jsx`).trim()).toBe('export { default, metadata } from "@/app/(legacy)/(port)/interpretation/page.jsx";');
  });
  it("les entrées M2-A du matcher n'attrapent ni sous-chemin ni variante : /interpretation/x, /interpretations", () => {
    expect(PROXY_MATCHER).toContain("/interpretation");
    expect(matchMigrated("/interpretations")).toBeNull();
  });
});

describe("M2-A / T2 — pages publiques statiques", () => {
  const T2 = ["/confidentialite", "/conditions", "/creer-un-compte", "/bienvenue", "/partenaires/u-study"];
  it("sont migrées : 307 sans cookie vers /{lang}, préfixées par l'adaptateur", () => {
    for (const p of T2) {
      expect(matchMigrated(p)?.pattern, p).toBe(p);
      expect(localizePath(p, "fr"), p).toBe(`/fr${p}`);
      expect(localizePath(`${p}?a=1#b`, "en"), p).toBe(`/en${p}?a=1#b`);
      const r = proxy(req(p, { "accept-language": "en" }));
      expect(r.status, p).toBe(307);
      expect(r.headers.get("location"), p).toBe(`http://localhost:3000/en${p}`);
      expect(r.headers.get("cache-control"), p).toBe("private, no-store");
      expect(r.headers.get("set-cookie"), p).toBeNull();
    }
  });
  it("les pages fr et en réexportent la page historique inchangée (textes légaux compris : aucune copie, aucune édition)", () => {
    for (const lang of LANGS) for (const p of T2) {
      expect(fs.existsSync(path.join(root, `src/app/(legacy)/(port)${p}/page.jsx`)), p).toBe(true);
      expect(read(`src/app/${lang}/(port)${p}/page.jsx`).trim(), `${lang}${p}`).toBe(`export { default, metadata } from "@/app/(legacy)/(port)${p}/page.jsx";`);
    }
  });
  it("aucun sous-chemin ni variante n'est migré ; /partenaires/h-learning reste hors M2-A", () => {
    for (const p of ["/confidentialite/x", "/conditionsx", "/creer-un-compte/", "/bienvenues", "/partenaires/u-study/x", "/partenaires/h-learning", "/partenaires"]) {
      expect(matchMigrated(p), p).toBeNull();
      expect(localizePath(p, "en"), p).toBe(p);
    }
    expect(proxy(req("/partenaires/h-learning", { "accept-language": "en" })).headers.get("location")).toBeNull();
  });
});

describe("M2-A / T3 — routes dynamiques à liste fermée", () => {
  it("les listes fermées égalent exactement les données (services : 5 ; partenaires : tous sauf les routes statiques h-learning et u-study)", () => {
    expect([...SERVICE_SLUGS].sort()).toEqual(SERVICES_META.map((s) => s.slug).sort());
    expect(SERVICE_SLUGS).toHaveLength(5);
    expect([...PARTNER_SLUGS].sort()).toEqual(PARTNER_META.map((p) => p.slug).filter((x) => x !== "h-learning" && x !== "u-study").sort());
    expect(PARTNER_SLUGS).not.toContain("h-learning"); expect(PARTNER_SLUGS).not.toContain("u-study");
  });
  it("les motifs du matcher sont synchronisés avec les listes", () => {
    expect(SERVICE_MATCHER).toBe(`/services/:slug(${SERVICE_SLUGS.join("|")})`);
    expect(PARTNER_MATCHER).toBe(`/partenaires/:slug(${PARTNER_SLUGS.join("|")})`);
  });
  it("slug connu : 307 vers /{lang} sans cookie ; préfixé par l'adaptateur", () => {
    for (const p of [...SERVICE_SLUGS.map((x) => `/services/${x}`), ...PARTNER_SLUGS.map((x) => `/partenaires/${x}`)]) {
      expect(localizePath(p, "en"), p).toBe(`/en${p}`);
      const r = proxy(req(p, { "accept-language": "fr" }));
      expect(r.status, p).toBe(307); expect(r.headers.get("location"), p).toBe(`http://localhost:3000/fr${p}`);
      expect(r.headers.get("set-cookie"), p).toBeNull(); expect(r.headers.get("cache-control"), p).toBe("private, no-store");
    }
  });
  it("slug inconnu, casse différente, sous-chemin : non migré, non redirigé (route historique inchangée)", () => {
    for (const p of ["/services/inconnu", "/services/Design", "/services/design/x", "/services/", "/partenaires/inconnu", "/partenaires/Lukondo", "/partenaires/h-learning", "/partenaires/lukondo/x", "/services/%64esign"]) {
      expect(matchMigrated(p), p).toBeNull(); expect(localizePath(p, "en"), p).toBe(p);
      const r = proxy(req(p, { "accept-language": "en" }));
      expect(r.headers.get("location"), p).toBeNull();
    }
  });
  it("pages fr/en : SSG borné (dynamicParams = false, generateStaticParams sur la liste), réexport de la page historique", () => {
    for (const lang of LANGS) for (const [d, list] of [["services", "SERVICE_SLUGS"], ["partenaires", "PARTNER_SLUGS"]]) {
      const f = read(`src/app/${lang}/(port)/${d}/[slug]/page.jsx`);
      expect(f).toMatch(/export const dynamicParams = false;/);
      expect(f).toContain(`return ${list}.map((slug) => ({ slug }));`);
      expect(f).toContain(`export { default, metadata } from "@/app/(legacy)/(port)/${d}/[slug]/page.jsx";`);
    }
  });
  it("non-collision /partenaires : u-study (statique) prioritaire, h-learning jamais migré", () => {
    expect(matchMigrated("/partenaires/u-study")?.pattern).toBe("/partenaires/u-study");
    expect(matchMigrated("/partenaires/h-learning")).toBeNull();
    for (const lang of LANGS) { expect(fs.existsSync(path.join(root, `src/app/${lang}/(port)/partenaires/h-learning`))).toBe(false); }
  });
});

describe("M2-A / T4 — layouts par langue des coques (site), (console), app", () => {
  it("chaque coque existe sous fr et en ; aucun layout de langue ne lit cookie ni en-tête (langue = constante du dossier)", () => {
    for (const lang of LANGS) {
      for (const f of ["(site)/layout.jsx", "(console)/layout.jsx", "app/layout.jsx", "(port)/layout.jsx", "(home)/layout.jsx", "layout.jsx"]) {
        const s = read(`src/app/${lang}/${f}`).replace(/\/\/.*$/gm, "");
        expect(s, `${lang}/${f}`).not.toMatch(/getRequestLang|cookies\(|headers\(/);
      }
      expect(read(`src/app/${lang}/app/layout.jsx`)).toContain(`const lang = "${lang}"; return <PortProviders clientOnly lang={lang}>`);
    }
  });
  it("la coque app reprend exactement l'arbre du layout historique (AppShell + Outlet), seule la source de la langue change", () => {
    const legacy = read("src/app/(legacy)/app/layout.jsx");
    expect(legacy).toContain("<OutletProvider outlet={children}><AppShell /></OutletProvider>");
    for (const lang of LANGS) expect(read(`src/app/${lang}/app/layout.jsx`)).toContain("<Suspense fallback={null}><OutletProvider outlet={children}><AppShell /></OutletProvider></Suspense>");
  });
  it("(site) et (console) réexportent le layout historique ; lot 2 : ce layout est celui des pages portées (PortProviders, rendu client)", () => {
    for (const lang of LANGS) for (const g of ["(site)", "(console)"]) {
      expect(read(`src/app/${lang}/${g}/layout.jsx`), `${lang}/${g}`).toContain(`export { default } from "@/app/(legacy)/${g}/layout.jsx";`);
      expect(read(`src/app/(legacy)/${g}/layout.jsx`)).toMatch(/<PortProviders clientOnly lang=\{await getRequestLang\(\)\}>/);
    }
  });
});

describe("M2-A / T5 — coque /app et pages à accès restreint", () => {
  const T5 = ["/dashboard", "/settings", "/admin", "/agent"]; // bascule : /app retirée (redirigée vers « / »)
  const FILE = { "/dashboard": "(console)/dashboard", "/settings": "(site)/settings", "/admin": "(port)/admin", "/agent": "(port)/agent" };
  it("sont migrées : 307 vers /{lang} sans cookie, sans lecture de session ; préfixées par l'adaptateur", () => {
    for (const p of T5) {
      expect(matchMigrated(p)?.pattern, p).toBe(p);
      expect(localizePath(p, "en"), p).toBe(`/en${p}`);
      const r = proxy(req(p, { "accept-language": "en", cookie: "refresh_token=SYNTHETIQUE; hc_session=x" }));
      expect(r.status, p).toBe(307); expect(r.headers.get("location"), p).toBe(`http://localhost:3000/en${p}`);
      expect(r.headers.get("set-cookie"), p).toBeNull(); expect(r.headers.get("cache-control"), p).toBe("private, no-store");
    }
  });
  it("seule la page d'accueil de /app est migrée : les sous-routes /app/* restent sans préfixe et hors proxy", () => {
    for (const p of ["/app", "/app/money", "/app/factures", "/app/transport", "/app/colis", "/app/logement", "/app/"]) {
      expect(matchMigrated(p), p).toBeNull(); expect(localizePath(p, "fr"), p).toBe(p);
      expect(proxy(req(p, { "accept-language": "en" })).headers.get("location"), p).toBeNull();
    }
  });
  it("les pages réexportent la page historique (gardes d'accès incluses, inchangées) ; pages restreintes en rendu dynamique", () => {
    for (const lang of LANGS) for (const p of T5) {
      const f = read(`src/app/${lang}/${FILE[p]}/page.jsx`);
      expect(f, `${lang}${p}`).toContain(`export { default, metadata } from "@/app/(legacy)/${FILE[p]}/page.jsx";`);
      expect(f, p).toContain('export const dynamic = "force-dynamic";');
    }
    expect(read("src/app/(legacy)/(port)/admin/page.jsx")).toContain("<AdminConfirmGate>");
  });
});
