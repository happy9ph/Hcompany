import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { buildRewrites, SECURITY_HEADERS } from "../next.config.mjs";

describe("rewrites same-origin", () => {
  it("relaie /api/v1 et /uploads vers l'origine configurée", () => {
    expect(buildRewrites("https://api.example.test")).toEqual([
      { source: "/api/v1/:path*", destination: "https://api.example.test/api/v1/:path*" },
      { source: "/uploads/:path*", destination: "https://api.example.test/uploads/:path*" },
    ]);
  });
  it("retire le slash final", () => { expect(buildRewrites("https://api.example.test/")[0].destination).toBe("https://api.example.test/api/v1/:path*"); });
  it("n'active aucun relais si l'origine est absente ou invalide", () => {
    for (const bad of [undefined, "", "   ", "javascript:alert(1)", "api.example.test", "https://", "ftp://x.test", "https://a.test/chemin"]) expect(buildRewrites(bad)).toEqual([]);
  });
});

describe("en-têtes de sécurité (parité avec vercel.json)", () => {
  const vercel = JSON.parse(readFileSync(join(process.cwd(), "..", "vercel.json"), "utf8"));
  const ref = Object.fromEntries(vercel.headers.flatMap((h) => h.headers).map((h) => [h.key.toLowerCase(), h.value]));
  it("reprend chaque en-tête du frontend Vite avec la même valeur", () => {
    for (const { key, value } of SECURITY_HEADERS) expect(ref[key.toLowerCase()], key).toBe(value);
    expect(SECURITY_HEADERS.length).toBe(Object.keys(ref).length);
  });
});

describe("aucun secret côté navigateur", () => {
  const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
  it("API_ORIGIN n'est jamais exposée via NEXT_PUBLIC_", () => {
    const files = [...walk(join(process.cwd(), "src")), join(process.cwd(), "next.config.mjs")];
    for (const f of files) expect(readFileSync(f, "utf8"), f).not.toMatch(/NEXT_PUBLIC_API_ORIGIN/);
  });
  it("aucun jeton dans localStorage/sessionStorage", () => {
    for (const f of walk(join(process.cwd(), "src"))) expect(readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, ""), f).not.toMatch(/(local|session)Storage/);
  });
});
