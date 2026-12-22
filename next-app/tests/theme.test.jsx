import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { render, screen, act } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { ThemeProvider, useTheme } from "../src/context/ThemeContext.jsx";

function Probe() { const { mode, effective, setMode } = useTheme(); return <><p data-testid="s">{mode}/{effective}</p><button onClick={() => setMode("dark")}>dark</button></>; }

describe("ThemeProvider (Next.js)", () => {
  it("rendu serveur identique quel que soit le cookie (pas d'écart d'hydratation)", () => {
    document.cookie = "hc_theme=dark; Path=/";
    expect(renderToString(<ThemeProvider><Probe /></ThemeProvider>).replace(/<!-- -->/g, "")).toContain("system/light");
  });
  it("lit le cookie après montage", async () => {
    document.cookie = "hc_theme=dark; Path=/";
    render(<ThemeProvider><Probe /></ThemeProvider>);
    await act(async () => {});
    expect(screen.getByTestId("s")).toHaveTextContent("dark/dark");
    expect(document.documentElement).toHaveClass("dark");
  });
  it("ne défait jamais le thème posé avant la première peinture (choix sombre, appareil en clair)", async () => {
    document.cookie = "hc_theme=dark; Path=/";
    document.documentElement.classList.add("dark"); // état laissé par le script de layout.jsx
    const seen = []; const toggle = vi.spyOn(document.documentElement.classList, "toggle").mockImplementation((_, on) => { seen.push(on); return on; });
    render(<ThemeProvider><Probe /></ThemeProvider>);
    await act(async () => {});
    toggle.mockRestore();
    expect(seen.length).toBeGreaterThan(0);
    expect(seen.every(Boolean)).toBe(true);
  });
  it("les pages ne choisissent pas leur palette en JavaScript (le HTML du serveur s'afficherait en clair)", () => {
    for (const f of ["infos/InfosPage", "h-services/HServiceView", "partenaires/PartnerView", "auth/AuthFrame", "h-learning/LearnKit"])
      expect(readFileSync(`src/components/${f}.jsx`, "utf8"), f).not.toMatch(/useTheme|appDark/);
    expect(readFileSync("src/components/infos/infos.module.css", "utf8")).not.toMatch(/--color-(cream|ink|surface)\s*:/);
  });
  it("setMode écrit le cookie hc_theme et bascule la classe", async () => {
    render(<ThemeProvider><Probe /></ThemeProvider>);
    await act(async () => { screen.getByText("dark").click(); });
    expect(document.cookie).toContain("hc_theme=dark");
    expect(document.documentElement).toHaveClass("dark");
  });
  it("useTheme hors provider lève une erreur explicite", () => {
    const spy = console.error; console.error = () => {};
    expect(() => render(<Probe />)).toThrow(/ThemeProvider/);
    console.error = spy;
  });
});
