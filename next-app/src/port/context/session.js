// Session utilisateur du port Next : UN SEUL état par chargement de page, au niveau du module.
// Pourquoi : PortProviders (donc UserProvider) est monté par 9 layouts distincts ; un état React par fournisseur était perdu
// à chaque changement de layout (/app/money → /money/demande/X). Le module, lui, survit aux navigations côté client.
// Après un rechargement complet (changement de layout racine, ex. /money/… → /fr/connexion), la session est restaurée
// une fois par /auth/refresh grâce au cookie httpOnly refresh_token (Path=/api/v1/auth), relayé en même origine.
// Le jeton d'accès ne vit qu'en mémoire : jamais dans le stockage du navigateur ni dans l'URL.
import { api, ApiError } from "@/port/lib/api.js";
import { clearLoadCache } from "@/port/lib/loadCache.js";
import { detachPush } from "@/port/lib/push.js";

const INITIAL = Object.freeze({ user: null, token: null, status: "loading" }); // "loading" | "ready"
let state = INITIAL;
let restorePromise = null;
const subs = new Set();

function set(patch) { state = { ...state, ...patch }; subs.forEach((f) => f()); }

export const subscribe = (f) => { subs.add(f); return () => subs.delete(f); };
export const getSnapshot = () => state;
export const getServerSnapshot = () => INITIAL;

/** Restauration au premier montage de la page (idempotente : un seul /auth/refresh par chargement). */
export function ensureRestored() {
  if (!restorePromise) {
    restorePromise = api.auth.refresh()
      .then((d) => set({ token: d?.access_token || null, user: d?.user || null, status: "ready" }))
      .catch(() => set({ token: null, user: null, status: "ready" })); // pas de session : cas normal, pas une erreur
  }
  return restorePromise;
}

function apply(data) {
  clearLoadCache(); // jamais de données en cache d'un autre compte
  set({ token: data?.access_token || null, user: data?.user || null, status: "ready" });
  return data;
}

export const signIn = async (email, password) => apply(await api.auth.signIn(email, password));
export const signInPartner = async (code, password) => apply(await api.auth.signInPartner(code, password));
export const signUp = (name, email, password) => api.auth.signUp(name, email, password); // aucun jeton : vérification OTP ensuite
export const signInWithOtp = async (identifier, channel, code, purpose = "login") => apply(await api.auth.verifyOtp(identifier, channel, code, purpose));
export const resetPassword = (newPassword) => api.auth.resetPassword(state.token, newPassword);
export const completeOAuth = async (accessToken, refreshToken) => apply(await api.auth.oauthComplete(accessToken, refreshToken));
export const adoptSession = (data) => apply(data); // session ouverte par QR : jeton d'accès seul

export async function signOutSession() {
  clearLoadCache();
  await detachPush(withAuth); // avant la fin de session : la révocation est authentifiée
  try { await api.auth.logout(); } catch { /* le cookie est de toute façon effacé côté serveur ou expirera */ }
  set({ token: null, user: null, status: "ready" });
}

/** Appel protégé : attend la restauration, puis rejoue UNE fois après un /auth/refresh si le jeton a expiré (401). */
export async function withAuth(fn) {
  await ensureRestored();
  try {
    return await fn(state.token);
  } catch (err) {
    if (!(err instanceof ApiError) || err.status !== 401) throw err;
    let data;
    try { data = await api.auth.refresh(); } catch (e) { set({ token: null, user: null, status: "ready" }); throw e; } // session vraiment terminée
    set({ token: data?.access_token || null, user: data?.user || null, status: "ready" });
    return fn(data?.access_token);
  }
}

/** Tests uniquement : remet le module à zéro. */
export function __resetSession() { state = INITIAL; restorePromise = null; subs.forEach((f) => f()); }
