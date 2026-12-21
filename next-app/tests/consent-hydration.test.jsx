// Bascule : le bandeau cookies ne doit pas faire diverger le HTML serveur et la première hydratation (erreur React #418 vue sur /infos
// pour tout visiteur ayant déjà répondu). Rendu serveur = bandeau fermé ; il ne s'ouvre qu'après le montage, et seulement sans réponse.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
vi.mock("@/port/router.jsx", () => ({ Link: ({ children, to, ...p }) => <a href={to} {...p}>{children}</a> }));
import { LanguageProvider } from "@/port/context/LanguageContext.jsx";
import { RegionProvider } from "@/port/context/RegionContext.jsx";
import CookieConsent from "@/components/consent/CookieConsent.jsx";

const tree = () => <LanguageProvider><RegionProvider><CookieConsent /></RegionProvider></LanguageProvider>;
const clearCookies = () => document.cookie.split(";").forEach((c) => { document.cookie = c.split("=")[0].trim() + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/"; });

describe("Bandeau cookies — hydratation", () => {
  beforeEach(clearCookies);
  it("le rendu serveur est le même avec ou sans cookie hc_consent (bandeau fermé)", () => {
    const without = renderToString(tree());
    document.cookie = "hc_consent=essential; path=/";
    const withCookie = renderToString(tree());
    expect(withCookie).toBe(without);
  });
  it("sans réponse : le bandeau s'ouvre après le montage", async () => {
    const { container } = render(tree());
    await waitFor(() => expect(container.textContent.length).toBeGreaterThan(0));
  });
  it("avec une réponse enregistrée : le bandeau reste fermé", async () => {
    document.cookie = "hc_consent=essential; path=/";
    const { container } = render(tree());
    await new Promise((r) => setTimeout(r, 50));
    expect(container.textContent).toBe("");
  });
});
