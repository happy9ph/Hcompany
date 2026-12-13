import { describe, it, expect } from "vitest";
import { seatsUsed, seatsLabel } from "./learningSeats.js";

const owner = (extra = {}) => ({ seats: 5, is_owner: true, members: [{ id: 1, email: "a@x.io" }, { id: 2, email: "b@x.io" }], ...extra });
const member = (extra = {}) => ({ seats: 5, is_owner: false, members: [], ...extra });

describe("seatsUsed : members_count compte les membres SANS le titulaire (+1)", () => {
  it("titulaire avec members_count", () => {
    expect(seatsUsed(owner({ members_count: 2 }))).toBe(3);
    expect(seatsLabel(owner({ members_count: 2 }))).toBe("3 / 5");
  });
  it("titulaire sans members_count (ancien backend) : repli sur la liste", () => {
    expect(seatsUsed(owner())).toBe(3);
    expect(seatsUsed(owner({ members: undefined }))).toBe(1);
  });
  it("simple membre avec members_count : nombre exact, sans liste", () => {
    expect(seatsUsed(member({ members_count: 2 }))).toBe(3);
    expect(seatsLabel(member({ members_count: 2 }))).toBe("3 / 5");
  });
  it("simple membre sans members_count : nombre inconnu, seul le total", () => {
    expect(seatsUsed(member())).toBeNull();
    expect(seatsLabel(member())).toBe("5 places");
    expect(seatsLabel(member(), false)).toBe("5 seats");
    // is_owner absent = pas titulaire (jamais de repli sur une liste qui ne le concerne pas)
    expect(seatsUsed({ seats: 5, members: [{ id: 1, email: "x@x.io" }] })).toBeNull();
  });
  it("members_count null, négatif, texte, NaN, décimal : ignoré", () => {
    for (const bad of [null, -1, "2", Number.NaN, 1.5, undefined]) {
      expect(seatsUsed(owner({ members_count: bad }))).toBe(3);
      expect(seatsUsed(member({ members_count: bad }))).toBeNull();
    }
  });
  it("members_count = 0 : seul le titulaire", () => {
    expect(seatsLabel(owner({ members: [], members_count: 0 }))).toBe("1 / 5");
    expect(seatsLabel(member({ members_count: 0 }))).toBe("1 / 5");
  });
  it("bouquet individuel : 1 / 1, jamais 2 / 1", () => {
    expect(seatsLabel({ seats: 1, is_owner: true, members: [], members_count: 0 })).toBe("1 / 1");
    expect(seatsLabel({ seats: 1, is_owner: true, members: [] })).toBe("1 / 1");
    expect(seatsLabel({ seats: 1, is_owner: false, members: [] })).toBe("1 place");
  });
  it("sans bouquet ou places absentes", () => {
    expect(seatsUsed(null)).toBeNull();
    expect(seatsLabel({ is_owner: true, members_count: 0 })).toBe("1 / 1");
  });
});
