// Notifications push du navigateur : accord, rattachement au compte, changement de clé, déconnexion.
import { beforeEach, describe, expect, it, vi } from "vitest";

const { calls } = vi.hoisted(() => ({ calls: [] }));
const KEY = "BAEC"; // base64url de [4, 1, 2]
const conf = { web: true, vapid_public_key: KEY };
vi.mock("@/port/lib/api.js", () => ({ api: { notifications: {
  pushConfig: async () => { if (conf.fail) throw new Error("404"); return conf; },
  registerDevice: async (token, d) => { calls.push(["register", token, d]); },
  revokeDevice: async (token, endpoint) => { calls.push(["revoke", token, endpoint]); },
} } }));
import { detachPush, disablePush, enablePush, keyBytes, resumePush, syncPush } from "@/port/lib/push.js";

const call = (fn) => fn("JETON");
let sub, reg;
const makeSub = (key) => ({ endpoint: "https://push.example/1", options: { applicationServerKey: new Uint8Array(key).buffer },
  toJSON: () => ({ keys: { p256dh: "P", auth: "A" } }), unsubscribe: vi.fn(async () => { sub = null; }) });

beforeEach(() => {
  calls.length = 0; sub = null; Object.assign(conf, { web: true, fail: false });
  reg = { pushManager: { getSubscription: async () => sub, subscribe: vi.fn(async (o) => (sub = makeSub(o.applicationServerKey))) } };
  Object.defineProperty(navigator, "serviceWorker", { configurable: true, value: { getRegistration: async () => reg, register: vi.fn(async () => reg), ready: Promise.resolve(reg) } });
  window.PushManager = class {};
  window.Notification = globalThis.Notification = { permission: "granted", requestPermission: async () => Notification.permission };
});

describe("notifications push", () => {
  it("clé publique décodée", () => expect([...keyBytes(KEY)]).toEqual([4, 1, 2]));
  it("activation : autorisation, abonnement, appareil envoyé avec ses clés", async () => {
    expect(await enablePush(call, "fr")).toBe("on");
    expect(calls).toEqual([["register", "JETON", { platform: "web", app: "hcompany", token: "https://push.example/1", p256dh: "P", auth: "A", locale: "fr" }]]);
  });
  it("refus dans le navigateur : rien n'est enregistré", async () => {
    Notification.permission = "denied";
    expect(await enablePush(call, "fr")).toBe("blocked");
    expect(calls).toEqual([]);
  });
  it("sans abonnement : aucun appel à la connexion, réglage « off »", async () => {
    await resumePush(call, "fr");
    expect(calls).toEqual([]);
    expect(await syncPush(call, "fr")).toBe("off");
  });
  it("reconnexion : l'appareil existant est rattaché sans nouvel abonnement", async () => {
    sub = makeSub([4, 1, 2]);
    await resumePush(call, "en");
    expect(calls.map((c) => c[0])).toEqual(["register"]);
    expect(reg.pushManager.subscribe).not.toHaveBeenCalled();
  });
  it("clé du serveur changée : réabonnement", async () => {
    const old = (sub = makeSub([9, 9, 9]));
    expect(await syncPush(call, "fr")).toBe("on");
    expect(old.unsubscribe).toHaveBeenCalled();
    expect(reg.pushManager.subscribe).toHaveBeenCalledOnce();
  });
  it("serveur éteint ou pas à jour : rien n'est proposé", async () => {
    conf.web = false;
    expect(await syncPush(call, "fr")).toBe("unavailable");
    conf.fail = true;
    expect(await syncPush(call, "fr")).toBe("unavailable");
  });
  it("désactivation : révoqué au serveur puis désabonné ; déconnexion : révoqué, abonnement gardé, panne ignorée", async () => {
    sub = makeSub([4, 1, 2]);
    await detachPush(call);
    expect(calls).toEqual([["revoke", "JETON", "https://push.example/1"]]);
    expect(sub).not.toBeNull();
    await detachPush(async () => { throw new Error("réseau"); });
    await disablePush(call);
    expect(sub).toBeNull();
  });
});
