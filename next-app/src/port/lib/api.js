// M3 Phase 1 : AUCUN appel réseau. Remplace lib/api.js de Vite pour les composants portés.
// Les listes publiques se résolvent à vide (les composants retombent sur leurs données statiques) ;
// toute action (envoi, session, notification, support) échoue avec un message explicite « non branché ».
export class ApiError extends Error { constructor(m, status = 0, data = null) { super(m); this.name = "ApiError"; this.status = status; this.data = data; } }
export class NetworkError extends ApiError { constructor(m) { super(m); this.name = "NetworkError"; } }
const OFF = "Non branché dans cette phase : aucune donnée n'est envoyée.";
const EMPTY = new Set(["services.catalog", "shop.categories", "auth.warmup", "promos.seen", "promos.clicked"]);
const make = (path) => new Proxy(() => {}, {
  get: (_, k) => (typeof k === "string" ? make(path ? `${path}.${k}` : k) : undefined),
  apply: () => (EMPTY.has(path) ? Promise.resolve(/^(auth\.warmup|promos\.)/.test(path) ? null : []) : Promise.reject(new NetworkError(OFF))),
});
export const api = make("");
export const uploadUrl = () => null;
export const BASE_URL = "";
// Confirmation administrateur : non fonctionnelle en Phase 1 (aucune session).
export const getAdminConfirm = () => null;
export const setAdminConfirm = () => {};
export const clearAdminConfirm = () => {};
