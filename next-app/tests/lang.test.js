// M3 étape 3 : résolution de la langue côté serveur (cookie hc_lang > Accept-Language > fr). Aucun cookie n'est créé.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { resolveLang, validCookieLang, langFromAcceptLanguage, SUPPORTED_LANGS, DEFAULT_LANG } from "../src/lib/lang.js";

describe("validCookieLang", () => {
  it.each([["fr", "fr"], ["en", "en"], ["EN", "en"], [" fr ", "fr"], ["%65n", "en"]])("accepte %j → %j", (v, r) => expect(validCookieLang(v)).toBe(r));
  it.each([[undefined], [null], [""], ["de"], ["fr-FR"], ["english"], ["%E0%A4%A"], [42], ["fr;en"]])("rejette %j", (v) => expect(validCookieLang(v)).toBeNull());
});

describe("langFromAcceptLanguage", () => {
  it.each([
    ["fr-FR,fr;q=0.9,en;q=0.8", "fr"],
    ["en-US,en;q=0.9", "en"],
    ["en-GB", "en"],
    ["de,en;q=0.5", "en"],                    // de non pris en charge : première langue prise en charge
    ["de-CH, fr;q=0.7, en;q=0.9", "en"],      // priorité q respectée (en 0.9 > fr 0.7)
    ["fr;q=0.5, en;q=0.5", "fr"],             // égalité : ordre d'apparition
    ["en;q=0, fr", "fr"],                     // q=0 = refusée
    ["EN-us", "en"],                          // casse
    ["  fr  ", "fr"],
    ["*", null], ["de", null], ["es-ES,it;q=0.9", null], ["", null], ["   ", null], [undefined, null], [null, null],
    ["en;q=abc", null],                       // q invalide : ignorée
    ["@@@,;;;,,,", null],
    ["fra", null],                            // sous-étiquette ISO 639-2 non prise en charge
  ])("%j → %j", (h, r) => expect(langFromAcceptLanguage(h)).toBe(r));
  it("borne la taille analysée (en-tête volumineux)", () => {
    const big = "de,".repeat(2000) + "en";
    expect(langFromAcceptLanguage(big)).toBeNull(); // « en » est au-delà de la limite analysée
  });
});

describe("resolveLang — ordre de priorité décidé par le propriétaire", () => {
  it("1. le cookie hc_lang valide l'emporte sur Accept-Language", () => {
    expect(resolveLang({ cookie: "en", acceptLanguage: "fr-FR,fr;q=0.9" })).toBe("en");
    expect(resolveLang({ cookie: "fr", acceptLanguage: "en-US" })).toBe("fr");
  });
  it("2. cookie absent ou invalide → première langue prise en charge d'Accept-Language", () => {
    expect(resolveLang({ acceptLanguage: "en-GB,en;q=0.9" })).toBe("en");
    expect(resolveLang({ cookie: "de", acceptLanguage: "de,en;q=0.5" })).toBe("en");
    expect(resolveLang({ cookie: "", acceptLanguage: "fr" })).toBe("fr");
  });
  it("3. rien d'exploitable → fr", () => {
    expect(resolveLang({})).toBe("fr");
    expect(resolveLang()).toBe("fr");
    expect(resolveLang({ cookie: "xx", acceptLanguage: "de,es;q=0.8,*;q=0.1" })).toBe("fr");
    expect(DEFAULT_LANG).toBe("fr");
  });
  it("ne renvoie jamais qu'une langue prise en charge", () => {
    for (const c of [undefined, "fr", "en", "de", "<script>"]) for (const a of [undefined, "en", "de", "*", "fr-CA"]) expect(SUPPORTED_LANGS).toContain(resolveLang({ cookie: c, acceptLanguage: a }));
  });
});

describe("branchement dans l'application", () => {
  const read = (p) => fs.readFileSync(path.join(process.cwd(), p), "utf8");
  it("le layout racine lit la langue de la requête et la pose sur <html lang>", () => {
    const s = read("src/app/layout.jsx");
    expect(s).toMatch(/getRequestLang\(\)/);
    expect(s).toMatch(/<html lang=\{lang\}/);
    expect(s).not.toMatch(/<html lang="fr"/);
  });
  it("les layouts du port transmettent la langue du serveur au fournisseur", () => {
    for (const p of ["src/app/(home)/layout.jsx", "src/app/(port)/layout.jsx", "src/app/app/layout.jsx"]) expect(read(p), p).toMatch(/lang=\{await getRequestLang\(\)\}/);
  });
  it("le fournisseur de langue ne dépend plus de navigator ni du cookie pour son premier rendu", () => {
    const s = read("src/port/context/LanguageContext.jsx");
    expect(s).toMatch(/initialLang/);
    expect(s).not.toMatch(/navigator\./);
    expect(s).not.toMatch(/detectLang|getInitialLang/);
  });
  it("aucune création de cookie côté serveur (lecture seule)", () => {
    for (const p of ["src/lib/lang.js", "src/lib/lang-server.js", "src/app/layout.jsx"]) expect(read(p), p).not.toMatch(/cookies\(\)\.set|\.set\(|Set-Cookie|cookieStore\.set/);
  });
});
