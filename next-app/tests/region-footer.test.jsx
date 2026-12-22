import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { countryCurrency, countryList } from "@/lib/countries.js";

const clear = () => { document.cookie = "hc_region=; Max-Age=0; Path=/"; };
const geo = (country) => vi.fn(async () => Response.json({ country }));
const timeZone = (tz) => vi.spyOn(Intl, "DateTimeFormat").mockImplementation(function F() { return { resolvedOptions: () => ({ timeZone: tz }) }; });

// Module neuf à chaque test : la réponse de /api/geo est gardée en mémoire le temps d'un chargement de page.
async function setup(fetchMock, lang = "fr") {
  vi.resetModules();
  vi.stubGlobal("fetch", fetchMock);
  const { RegionProvider, useRegion } = await import("@/port/context/RegionContext.jsx");
  const { LanguageProvider } = await import("@/port/context/LanguageContext.jsx");
  function Probe() {
    const r = useRegion();
    return (<div>
      <p data-testid="r">{r.country || (r.resolved ? "inconnu" : "attente")}|{r.info.name[lang]}|{r.currency}</p>
      <button onClick={() => r.setCountry("FR")}>FR</button><button onClick={() => r.setCurrency("EUR")}>EUR</button>
    </div>);
  }
  return <LanguageProvider initialLang={lang}><RegionProvider><Probe /></RegionProvider></LanguageProvider>;
}
const text = () => screen.getByTestId("r").textContent;

describe("pays du visiteur", () => {
  beforeEach(clear);
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); clear(); });

  it.each([["ZM", "Zambie", "ZMW"], ["CD", "RD Congo", "USD"], ["TZ", "Tanzanie", "USD"], ["DE", "Allemagne", "EUR"], ["ZA", "Afrique du Sud", "ZAR"]])("affiche le pays réel : %s", async (code, name, cur) => {
    render(await setup(geo(code)));
    await waitFor(() => expect(text()).toBe(`${code}|${name}|${cur}`));
  });
  it("l'adresse IP l'emporte sur le fuseau horaire", async () => {
    const ui = await setup(geo("KE")); timeZone("Africa/Lusaka");
    render(ui);
    await waitFor(() => expect(text()).toMatch(/^KE\|/));
  });
  it("sans pays réseau, utilise le fuseau horaire", async () => {
    const ui = await setup(geo(null)); timeZone("Africa/Lubumbashi");
    render(ui);
    await waitFor(() => expect(text()).toMatch(/^CD\|/));
  });
  it("n'invente aucun pays quand tout est inconnu", async () => {
    const ui = await setup(vi.fn(async () => { throw new Error("hors ligne"); })); timeZone("UTC");
    render(ui);
    await waitFor(() => expect(text()).toBe("inconnu||ZMW"));
  });
  it("le HTML serveur n'affiche aucun pays", async () => {
    expect(renderToString(await setup(geo("ZM")))).toContain("attente");
  });
  it("garde un choix manuel dans le même pays, puis revient au pays réel après un déplacement", async () => {
    const first = render(await setup(geo("ZM")));
    await waitFor(() => expect(text()).toMatch(/^ZM\|/));
    fireEvent.click(screen.getByText("FR"));
    expect(text()).toMatch(/^FR\|France\|EUR/);
    first.unmount();
    const second = render(await setup(geo("ZM")));
    await waitFor(() => expect(text()).toMatch(/^FR\|/));
    second.unmount();
    render(await setup(geo("CD")));
    await waitFor(() => expect(text()).toMatch(/^CD\|/));
  });
  it("changer de devise ne fige pas le pays", async () => {
    const first = render(await setup(geo("ZM")));
    await waitFor(() => expect(text()).toMatch(/^ZM\|/));
    fireEvent.click(screen.getByText("EUR"));
    first.unmount();
    render(await setup(geo("CD")));
    await waitFor(() => expect(text()).toBe("CD|RD Congo|EUR"));
  });
  it("un choix fait avant la fin de la détection n'est pas écrasé", async () => {
    let answer;
    render(await setup(vi.fn(() => new Promise((r) => { answer = r; }))));
    fireEvent.click(screen.getByText("FR"));
    expect(text()).toMatch(/^FR\|/);
    await act(async () => { answer(Response.json({ country: "ZM" })); });
    expect(text()).toMatch(/^FR\|/);
    expect(decodeURIComponent(document.cookie)).toContain('"detected":"ZM"');
  });
  it("ignore l'ancien cookie qui figeait la Zambie", async () => {
    document.cookie = `hc_region=${encodeURIComponent(JSON.stringify({ country: "ZM", currency: "ZMW", manual: true }))}; Path=/`;
    render(await setup(geo("CD")));
    await waitFor(() => expect(text()).toMatch(/^CD\|/));
  });
});

describe("liste des pays", () => {
  it("couvre tous les pays, nommés et sans doublon", () => {
    for (const l of ["fr", "en"]) {
      const list = countryList(l);
      expect(list.length).toBe(245);
      expect(new Set(list.map((c) => c.code)).size).toBe(245);
      expect(list.filter((c) => !c.name || c.name === c.code)).toEqual([]);
    }
  });
  it("n'utilise que des devises connues", () => { for (const c of countryList()) expect(["ZMW", "USD", "EUR", "ZAR", "GBP"]).toContain(countryCurrency(c.code)); });
});
