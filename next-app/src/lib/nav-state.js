// M2-B2 — « état de navigation » (state de React Router) pour l'adaptateur src/port/router.jsx, conservé dans history.state.
// Vite (React Router) range l'état de chaque entrée d'historique dans history.state.usr : il survit au rechargement et au retour
// arrière, et ne passe JAMAIS par l'URL. Même convention ici (clé `usr`), à côté des clés internes de Next (__NA, arbre).
//
// Deux cas, selon la mise en page racine de départ et d'arrivée :
//  - même racine (navigation douce de Next) : router.push/replace inchangé, puis l'état est écrit dans l'entrée créée
//    (history.replaceState en conservant les clés de Next) dès que la nouvelle URL est en place. Next ne met l'URL du
//    navigateur à jour qu'APRÈS le rendu de la page d'arrivée (useInsertionEffect de son HistoryUpdater) : pendant ce premier
//    rendu, window.location et history.state sont encore ceux de la page de départ. L'arrivée est donc reconnue avec le chemin
//    que Next est en train de rendre (usePathname/useSearchParams, passés à resolveNavState) : l'état en attente est servi dès
//    le premier rendu (correction A-1), et l'état de l'entrée précédente n'est jamais servi à la nouvelle page (A-2).
//  - racines différentes (/fr|/en ↔ routes sans préfixe) : Next fait de toute façon un chargement complet de document
//    (location.assign). On crée l'entrée nous-mêmes avec son état (pushState/replaceState marqué __NA, donc non intercepté
//    par Next) puis on recharge : le navigateur conserve history.state au rechargement. Résultat visible identique (une
//    entrée, un chargement complet de la même URL), l'état en plus.
//    Une redirection serveur (307 du proxy) ferait perdre l'état : depuis une page sans préfixe, une route migrée est donc
//    visée directement sous /{langue}, la langue étant celle que choisirait le proxy (cookie hc_lang > langue servie au
//    chargement, elle-même issue de Accept-Language). Seulement pour une navigation AVEC état.
// Sans état (cas de loin le plus fréquent), le comportement de navigation est strictement celui d'avant M2-B2.
// Aucune donnée n'est écrite dans l'URL, un cookie ou le stockage du navigateur.
import { LANGS, matchMigrated, stripLang, isExcludedFromLangRedirect } from "./migrated-routes.js";
import { validCookieLang } from "./lang.js";

export const STATE_KEY = "usr";
const LANG_ROOT = /^\/(fr|en)(?=\/|$)/;
/** "lang" pour /fr/… et /en/… (layouts app/fr, app/en), "legacy" sinon (layout (legacy)). */
export const rootOf = (pathname) => (LANG_ROOT.test(pathname || "") ? "lang" : "legacy");

let ENV = null; // tests : environnement navigateur simulé
export const __setNavEnv = (e) => { ENV = e; };
const env = () => ENV ?? (typeof window !== "undefined" ? window : null);
// Langue servie au chargement du document (<html lang> du layout, calculée côté serveur comme le proxy), lue à l'évaluation
// du module, avant toute bascule de langue par l'utilisateur.
const INITIAL_LANG = typeof document !== "undefined" ? document.documentElement.lang : undefined;

// Les entrées créées par une navigation « racines différentes » (pushState + rechargement) partagent leur document d'origine aux
// yeux du navigateur : un retour arrière vers l'une d'elles arrive ici en popstate (même document) au lieu d'un chargement.
// Next ne peut pas afficher une autre mise en page racine en navigation douce : il ferait un nouveau chargement poussé
// (perte de l'état et de l'historique « suivant »). On recharge donc l'entrée atteinte, comme un retour arrière classique entre
// deux documents : l'état de l'entrée et l'historique sont conservés. Écouteur en capture, installé avant celui de Next.
const DOC_ROOT = typeof window !== "undefined" ? rootOf(window.location.pathname) : null;
if (typeof window !== "undefined" && !window.__hcNavStatePop) {
  window.__hcNavStatePop = true;
  window.addEventListener("popstate", (e) => {
    if (rootOf(window.location.pathname) === DOC_ROOT) return;
    e.stopImmediatePropagation();
    window.location.reload();
  }, true);
}

// Lot 1 : une fois un rechargement complet lancé (navigation entre racines), la page qui part est « gelée » jusqu'au rechargement :
// elle continue de voir SON état (pas celui de l'entrée qu'on vient d'écrire pour la page d'arrivée) et toute autre navigation
// est ignorée. Sans cela, /verifier, rendu une dernière fois avec l'état { justSignedIn } de /app, croyait avoir perdu l'e-mail et
// renvoyait vers /connexion, ce qui écrasait la navigation vers l'espace de l'utilisateur.
let unloading = null; // { state } : état servi à la page qui part
let pending = null; // { state, path, from } : état à attacher à l'entrée créée par une navigation douce en cours (from, path : formes normalisées)
let memo = null; // { loc, state } : dernier état attaché (repli si Next réécrit history.state sans lui sur la même entrée)
const listeners = new Set();
const emit = () => { for (const l of listeners) l(); };
const locOf = (w) => w.location.pathname + w.location.search;
const safeDecode = (x) => { try { return decodeURIComponent(x); } catch { return x; } };
// Forme comparable d'un emplacement : chemin décodé + requête sérialisée par URLSearchParams (comme useSearchParams de Next).
export const normLoc = (pathname, search) => `${safeDecode(pathname || "/")}?${new URLSearchParams(search || "").toString()}`;
const winLoc = (w) => normLoc(w.location.pathname, w.location.search);


const cookieValue = (cookieStr, name) => {
  for (const part of String(cookieStr || "").split(";")) { const i = part.indexOf("="); if (i > -1 && part.slice(0, i).trim() === name) return part.slice(i + 1); }
  return undefined;
};
/** Langue que choisirait le proxy pour ce navigateur : cookie hc_lang valide, sinon langue servie au chargement ; null si inconnue. */
export function proxyLang(cookieStr = env()?.document?.cookie, initialLang = INITIAL_LANG) {
  return validCookieLang(cookieValue(cookieStr, "hc_lang")) ?? (LANGS.includes(initialLang) ? initialLang : null);
}

/** Destination d'une navigation AVEC état : une route migrée visée depuis une page sans préfixe l'est directement sous /{lang}. */
export function stateTarget(href, currentPath, lang) {
  const m = typeof href === "string" ? href.match(/^(\/[^?#]*)([?#].*)?$/) : null;
  if (!m || m[1].startsWith("//")) return href;
  if (rootOf(currentPath) === "legacy" && rootOf(m[1]) === "legacy" && LANGS.includes(lang) && !isExcludedFromLangRedirect(m[1]) && matchMigrated(m[1])) return `/${lang}${href}`;
  return href;
}

const isAppPath = (href) => typeof href === "string" && href.startsWith("/") && !href.startsWith("//");
const pathOf = (href) => href.split(/[?#]/)[0] || "/";

/** Toute navigation SANS état efface l'état en attente (comme React Router : la nouvelle entrée n'a pas d'état). */
export function resetNavState() { pending = null; memo = null; }
/** Tests uniquement : la page simulée a été rechargée. */
export function __afterReload() { unloading = null; }

/**
 * Navigation de l'adaptateur. `state === undefined` : exactement router.push/replace(href), comme avant M2-B2.
 * Retourne "soft", "hard" ou "plain" (utile aux tests).
 */
export function navigateWithState({ router, href, state, replace = false }) {
  const w = env();
  if (unloading) return "ignored";
  if (state === undefined || !w || !isAppPath(href)) { resetNavState(); replace ? router.replace(href) : router.push(href); return "plain"; }
  const cur = w.location.pathname;
  const target = stateTarget(href, cur, proxyLang());
  if (rootOf(cur) !== rootOf(pathOf(target))) {
    const leaving = { state: readNavState() };
    resetNavState();
    try {
      const data = { __NA: true, [STATE_KEY]: state }; // __NA : Next laisse passer l'appel sans le transformer en navigation douce
      if (replace) w.history.replaceState(data, "", target); else w.history.pushState(data, "", target);
    } catch { // état non sérialisable (structured clone) : navigation sans état, comme avant
      replace ? w.location.replace(target) : w.location.assign(target);
      return "hard";
    }
    unloading = leaving;
    w.location.reload();
    return "hard";
  }
  pending = { state, path: safeDecode(stripLang(pathOf(target))), from: winLoc(w) };
  memo = null;
  replace ? router.replace(target) : router.push(target);
  return "soft";
}

/** À appeler après chaque changement d'URL : écrit l'état en attente dans l'entrée d'arrivée (clés de Next conservées). */
export function syncNavState() {
  const w = env(); if (!w) return;
  if (memo && memo.loc !== locOf(w)) memo = null;
  if (!pending || winLoc(w) === pending.from) return; // navigation pas encore arrivée
  const p = pending; pending = null;
  if (safeDecode(stripLang(w.location.pathname)) !== p.path) return; // arrivée ailleurs (redirection) : état abandonné
  memo = { loc: locOf(w), state: p.state };
  try { w.history.replaceState({ ...(w.history.state || {}), [STATE_KEY]: p.state }, ""); } catch { /* état gardé en mémoire seulement */ }
  emit();
}

/**
 * Lot 1 (L-1) : remplace l'état de l'entrée ACTIVE sans naviguer (équivalent de navigate(même URL, { replace, state }) de React Router,
 * que l'adaptateur ne sait pas faire sur la même URL). Clés de Next conservées. Ne fait rien côté serveur.
 */
export function replaceCurrentNavState(state) {
  const w = env(); if (!w) return;
  memo = { loc: locOf(w), state };
  try { w.history.replaceState({ ...(w.history.state || {}), [STATE_KEY]: state }, ""); } catch { /* état gardé en mémoire seulement */ }
  emit();
}

/** État de l'entrée d'historique ACTIVE du navigateur (null s'il n'y en a pas). Référence stable tant que l'entrée ne change pas. */
export function readNavState() {
  const w = env(); if (!w) return null;
  const s = w.history.state;
  if (s && typeof s === "object" && STATE_KEY in s) return s[STATE_KEY] ?? null;
  if (memo && memo.loc === locOf(w)) return memo.state;
  return null;
}

/**
 * État à servir à la page que Next est en train de rendre (renderPath/renderSearch : usePathname() et useSearchParams()).
 * - navigation douce avec état en cours, page d'arrivée en rendu : l'état en attente, dès le premier rendu (A-1) ;
 * - Next rend déjà une autre URL que celle du navigateur (URL pas encore écrite) : null, jamais l'état de l'entrée précédente (A-2) ;
 * - sinon : l'état de l'entrée active (entryState = readNavState()).
 */
export function resolveNavState(renderPath, renderSearch, entryState) {
  const w = env(); if (!w || typeof renderPath !== "string") return null;
  if (unloading) return unloading.state;
  const render = normLoc(renderPath, renderSearch);
  if (pending && render !== pending.from && safeDecode(stripLang(renderPath)) === pending.path) return pending.state;
  if (render !== winLoc(w)) return null;
  return entryState;
}

export function subscribeNavState(cb) {
  listeners.add(cb);
  const w = env(); const onPop = () => { memo = null; cb(); };
  w?.addEventListener?.("popstate", onPop);
  return () => { listeners.delete(cb); w?.removeEventListener?.("popstate", onPop); };
}
