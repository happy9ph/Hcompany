import { describe, it, expect } from "vitest";
import { answer } from "./chatbotEngine.js";
import { SERVICE_UI } from "./servicePageUi.js";

describe("chatbot local", () => {
  it("répond sur les tarifs sans inventer de prix", () => {
    const r = answer("quels sont vos tarifs ?", "fr");
    expect(r.topic).toBe("pricing");
    expect(r.text).toContain("150");
  });
  it("comprend une faute de frappe", () => {
    expect(answer("mot de pass oublie", "fr").topic).toBe("password_forgot");
  });
  it("répond en anglais", () => {
    expect(answer("how do I send a parcel", "en").text).toMatch(/Parcels?/);
  });
  it("calcule sans eval", () => {
    expect(answer("combien font 12 x 5 + 3", "fr").text).toContain("63");
    expect(answer("alert(1)", "fr").text).not.toContain("1 =");
  });
  it("avoue ne pas savoir et propose le contact", () => {
    const r = answer("qui a gagné la coupe du monde 1998", "fr");
    expect(r.cta).toBe(true);
    expect(r.text).toMatch(/préfère ne rien inventer/);
  });
  it("suit la conversation avec « oui »", () => {
    const first = answer("devenir partenaire", "fr");
    const next = answer("oui", "fr", { topic: first.topic });
    expect(next.topic).not.toBe(first.topic);
  });
});

describe("textes de l'interface", () => {
  it("FR et EN ont les mêmes clés", () => {
    expect(Object.keys(SERVICE_UI.fr).sort()).toEqual(Object.keys(SERVICE_UI.en).sort());
  });
});

describe("chatbot : précision des réponses", () => {
  const topic = (q, l = "fr") => answer(q, l).topic;
  it("reconnaît les variantes de remboursement / annulation", () => {
    expect(topic("remboursement")).toBe("refund");
    expect(topic("do you offer refunds", "en")).toBe("refund");
    expect(topic("puis-je annuler ma réservation")).toBe("refund");
  });
  it("distingue hôte, logement et restaurant partenaire", () => {
    expect(topic("devenir hôte")).toBe("host");
    expect(topic("hébergement à lubumbashi")).toBe("lodging_book");
    expect(topic("je veux ouvrir un restaurant sur la plateforme")).toBe("join");
    expect(topic("become a partner agency", "en")).toBe("join");
    expect(topic("h-food")).toBe("h_restaurant");
  });
  it("répond aux questions de délai, de paiement et de site web", () => {
    expect(topic("combien de temps pour une réponse")).toBe("response_time");
    expect(topic("quels moyens de paiement")).toBe("payment");
    expect(topic("vous faites des sites web ?")).toBe("trades");
    expect(topic("interpretation service", "en")).toBe("interpretation");
  });
  it("répond sur l'identité sans rien inventer", () => {
    expect(topic("qui t'a créé")).toBe("team_who");
    expect(answer("are you a robot", "en").text).toMatch(/automated/i);
  });
  it("n'invente jamais de prix hors de la base", () => {
    const t = answer("quel est le prix d'un billet lusaka lubumbashi", "fr").text;
    expect(t).not.toMatch(/\d+\s?(\$|usd|zmw|kwacha)/i);
  });
  it("aucun emoji dans les réponses", () => {
    for (const q of ["bonjour", "une blague", "merci", "hello"]) expect(answer(q, "fr").text).not.toMatch(/\p{Extended_Pictographic}/u);
  });
});
