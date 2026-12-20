// Sélection du client API du port Next (mission Auth Next / H-Money).
// - HC_API_LIVE === "1" (fixé au BUILD par next.config.mjs, seulement si API_ORIGIN est valide ET autorisé) : client réel
//   (api.live.js, même contrat que Vite, même origine via les rewrites).
// - Sinon (cas par défaut, dont tout build sans API_ORIGIN) : adaptateur sans réseau de la Phase 1 (api.stub.js), inchangé.
import * as live from "./api.live.js";
import * as stub from "./api.stub.js";

export const API_LIVE = process.env.HC_API_LIVE === "1";
const M = API_LIVE ? live : stub;

export const api = M.api;
export const ApiError = M.ApiError;
export const NetworkError = M.NetworkError;
export const uploadUrl = M.uploadUrl;
export const BASE_URL = M.BASE_URL;
export const getAdminConfirm = M.getAdminConfirm;
export const setAdminConfirm = M.setAdminConfirm;
export const clearAdminConfirm = M.clearAdminConfirm;
