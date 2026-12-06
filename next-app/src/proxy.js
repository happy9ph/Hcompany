// M3 Phase 2 / M1 — redirection des URL pilotes SANS préfixe de langue vers /{lang}/… (décisions D-02, D-03, N-2).
// Règle de langue : cookie hc_lang (seulement s'il existe déjà) > Accept-Language > fr (src/lib/lang.js). Aucun cookie n'est créé.
// Le matcher est ÉTROIT : seules les six routes pilotes (sans préfixe) et les identifiants de formation invalides sous /fr|/en passent ici ; API, uploads, _next, OAuth, QR, fichiers statiques,
// « / » et toutes les autres routes n'atteignent pas ce fichier. Le proxy ne lit ni session ni jeton et ne décide d'aucun accès.
import { NextResponse } from "next/server";
import { resolveLang } from "./lib/lang.js";
import { INVALID_FORMATION_ID_DESTINATION, isExcludedFromLangRedirect, isInvalidFormationPath, matchMigrated } from "./lib/migrated-routes.js";

export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  // Identifiant de formation invalide sous /fr|/en : 404 réel sans rendu ni cache (aucune entrée ISR, aucun s-maxage). Remplace les rewrites E-b.
  if (isInvalidFormationPath(pathname)) return NextResponse.rewrite(new URL(INVALID_FORMATION_ID_DESTINATION, request.url));
  // Défense en profondeur : exclusions obligatoires, puis validation du paramètre par le registre (valeur invalide : servie telle quelle).
  if (isExcludedFromLangRedirect(pathname) || !matchMigrated(pathname)) return NextResponse.next();
  const lang = resolveLang({ cookie: request.cookies.get("hc_lang")?.value, acceptLanguage: request.headers.get("accept-language") });
  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${pathname}`; // seule la partie chemin change : requête (search) laissée telle que reçue, jamais relue ni reconstruite
  // NB : Next normalise l'URL entrante AVANT le proxy (%c3→%C3, ~→%7E, « flag »→« flag= », %20→+) ; les paires nom/valeur décodées,
  // leur ordre et leurs répétitions sont conservés (vérifié en HTTP réel par scripts/verify-m1.mjs). L'ancre (#…) n'est jamais envoyée au serveur.
  const res = NextResponse.redirect(url, 307); // temporaire (D-09 : 308 non décidé)
  res.headers.set("Cache-Control", "private, no-store");
  res.headers.set("Vary", "Cookie, Accept-Language");
  return res;
}

// Littéral statique exigé par Next ; un test de contrat vérifie qu'il est strictement égal à PROXY_MATCHER (registre).
export const config = { matcher: ["/infos", "/h/:slug", "/formations", "/formations/:id(\\d+)", "/connexion", "/compte", "/interpretation",
  "/confidentialite", "/conditions", "/creer-un-compte", "/bienvenue", "/partenaires/u-study",
  "/services/:slug(cybersecurite|developpement|design|infrastructure|maintenance)", "/partenaires/:slug(lukondo|confismila)",
  "/app", "/dashboard", "/settings", "/admin", "/agent",
  "/:lang(fr|en)/formations/:id((?![1-9][0-9]{0,4}(?:/|$))[^/]+)"] };
