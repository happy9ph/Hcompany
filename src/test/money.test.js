import { expect, it } from "vitest";
import { money } from "../lib/money";

it("garde la devise du serveur, avec deux décimales seulement si besoin", () => {
  expect([money(15, "ZMW"), money(0.5, "USD"), money(2.1, "USD"), money(null, "ZMW")]).toEqual(["15 ZMW", "0,50 USD", "2,10 USD", "0 ZMW"]);
});
