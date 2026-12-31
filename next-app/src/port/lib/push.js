// Notifications push du navigateur (Web Push) : le backend central envoie, public/sw.js affiche. Même logique que Rafiki Hpartenaire.
// L'abonnement du navigateur EST le choix de la personne. À la déconnexion, le serveur cesse d'envoyer mais l'abonnement reste :
// la connexion suivante rattache l'appareil au bon compte, sans rien redemander.
// `call(fn)` : appel authentifié (withAuth). États : unsupported | install | unavailable | blocked | off | on.
import { api } from "./api.js";

const supported = () => typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

/** Sur iPhone et iPad, Apple n'autorise le push qu'une fois le site ajouté à l'écran d'accueil. */
function iosInBrowser() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios && !window.matchMedia("(display-mode: standalone)").matches;
}

export function keyBytes(base64url) {
  return Uint8Array.from(atob(base64url.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
}

const currentSubscription = async () => (supported() ? (await (await navigator.serviceWorker.getRegistration("/"))?.pushManager.getSubscription()) ?? null : null);

/** Abonne le navigateur avec la clé du serveur (réabonnement si elle a changé), puis rattache l'appareil au compte connecté. */
async function subscribe(call, reg, key, locale) {
  let sub = await reg.pushManager.getSubscription();
  const known = sub?.options.applicationServerKey && new Uint8Array(sub.options.applicationServerKey);
  if (sub && !(known && known.length === key.length && known.every((b, i) => b === key[i]))) {
    await sub.unsubscribe();
    sub = null;
  }
  sub ??= await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
  const { keys } = sub.toJSON();
  await call((token) => api.notifications.registerDevice(token, { platform: "web", app: "hcompany", token: sub.endpoint, p256dh: keys.p256dh, auth: keys.auth, locale }));
}

export async function syncPush(call, locale) {
  if (!supported()) return typeof window !== "undefined" && iosInBrowser() ? "install" : "unsupported";
  let conf;
  try { conf = await call((token) => api.notifications.pushConfig(token)); } catch { return "unavailable"; } // serveur pas à jour ou injoignable
  if (!conf?.web) return "unavailable";
  if (Notification.permission === "denied") return "blocked";
  if (Notification.permission !== "granted" || !(await currentSubscription())) return "off";
  try {
    await subscribe(call, await navigator.serviceWorker.getRegistration("/"), keyBytes(conf.vapid_public_key), locale);
    return "on";
  } catch { return "off"; }
}

/** À la connexion : si la personne avait accepté sur ce navigateur, l'appareil est rattaché à son compte. Sinon, aucun appel. */
export async function resumePush(call, locale) {
  if (await currentSubscription().catch(() => null)) await syncPush(call, locale);
}

/** À appeler depuis un clic : les navigateurs refusent la demande d'autorisation autrement. Le service worker n'est installé qu'ici. */
export async function enablePush(call, locale) {
  const permission = await Notification.requestPermission();
  if (permission === "denied") return "blocked";
  if (permission !== "granted") return "off";
  const conf = await call((token) => api.notifications.pushConfig(token));
  if (!conf?.web) return "unavailable";
  await navigator.serviceWorker.register("/sw.js", { scope: "/" });
  await subscribe(call, await navigator.serviceWorker.ready, keyBytes(conf.vapid_public_key), locale);
  return "on";
}

export async function disablePush(call) {
  const sub = await currentSubscription();
  if (!sub) return;
  await call((token) => api.notifications.revokeDevice(token, sub.endpoint));
  await sub.unsubscribe();
}

/** Avant la déconnexion. Ne la bloque jamais : 3 secondes au plus, erreurs ignorées. */
export async function detachPush(call) {
  const work = currentSubscription().then((sub) => sub && call((token) => api.notifications.revokeDevice(token, sub.endpoint)));
  await Promise.race([work.catch(() => {}), new Promise((r) => setTimeout(r, 3000))]);
}
