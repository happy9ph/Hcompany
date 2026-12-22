import { beforeEach, describe, expect, it } from "vitest";
import { foodCart, toVendors } from "@/port/lib/foodCart.js";

describe("H-Food (Next) : un panier = un vendeur", () => {
  beforeEach(() => { document.cookie = "hc_cart=; Max-Age=0; Path=/"; foodCart._reset(); });
  it("refuse le plat d'un autre vendeur et désigne celui du panier", () => {
    expect(foodCart.add({ rid: 1, iid: 5, vname: "Chez Mama" })).toBe(true);
    expect(foodCart.add({ rid: 2, iid: 6, vname: "Grace" })).toBe(false);
    expect(foodCart.getState().conflict).toEqual({ rid: 1 });
    expect(toVendors(foodCart.getState()).map((v) => v.restaurant_id)).toEqual([1]);
  });
  it("réduit un ancien panier au vendeur gardé", () => {
    document.cookie = `hc_cart=${encodeURIComponent("1.5.1~2.6.1")}; Path=/`; foodCart.restore();
    foodCart.keepVendor(2);
    expect(toVendors(foodCart.getState()).map((v) => v.restaurant_id)).toEqual([2]);
  });
});
