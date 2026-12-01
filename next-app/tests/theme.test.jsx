import { describe, expect, it } from "vitest";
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
