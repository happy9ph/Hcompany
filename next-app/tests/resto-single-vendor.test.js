import fs from "node:fs";
import { beforeEach, describe, expect, it } from "vitest";
import { foodMoney } from "@/port/lib/foodMoney.js";
import { RESTO_UI } from "@/port/i18n/restoUi.js";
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

describe("H-Food (Next) : montants de la commande", () => {
  it("exacts et dans la devise du vendeur", () => {
    expect(foodMoney(56.07, "ZMW")).toBe("K 56,07");
    expect(foodMoney(6.96, "USD", "en")).toBe("$ 6.96");
  });
  it("trois libellés et le message de livraison validés", () => {
    expect(RESTO_UI.fr.totals).toMatchObject({
      items: "Sous-total des produits", fee: "Frais Hcompany", total: "Total à payer",
      deliveryApart: "Les frais de livraison ne sont pas inclus dans ce paiement. Ils seront convenus avec le vendeur et payés séparément lors de la livraison.",
    });
    expect(Object.keys(RESTO_UI.en.totals)).toEqual(Object.keys(RESTO_UI.fr.totals));
  });
  it("la page d'une commande affiche son détail, pas la liste", () => {
    const page = fs.readFileSync("src/app/(legacy)/(port)/restaurant/commandes/[code]/page.jsx", "utf8");
    expect(page).toContain("<OrderDetail />");
  });
});
