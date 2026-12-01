import { describe, expect, it } from "vitest";
import { GET } from "../src/app/api/geo/route.js";
const call = (h) => GET(new Request("http://x/api/geo", { headers: h }));
describe("/api/geo", () => {
  it("renvoie le pays en majuscules (2 lettres) lu dans l'en-tête Vercel", async () => { expect(await (await call({ "x-vercel-ip-country": "zm" })).json()).toEqual({ country: "ZM" }); });
  it("tronque une valeur trop longue", async () => { expect((await (await call({ "x-vercel-ip-country": "ZMB" })).json()).country).toBe("ZM"); });
  it("renvoie null sans en-tête", async () => { expect(await (await call({})).json()).toEqual({ country: null }); });
  it("n'est pas mis en cache partagé", async () => { expect((await call({})).headers.get("cache-control")).toMatch(/private/); });
});
