import { describe, expect, it } from "vitest";
import { foodMoney } from "../lib/foodMoney.js";

describe("montants H-Food", () => {
  it("exacts, dans la devise du vendeur, jamais convertis ni arrondis", () => {
    expect(foodMoney(56.07, "ZMW")).toBe("K 56,07");
    expect(foodMoney(6.9, "USD")).toBe("$ 6,90");
    expect(foodMoney(120, "ZMW")).toBe("K 120");
    expect(foodMoney(1500.5, "USD", "en")).toBe("$ 1,500.50");
  });
});
