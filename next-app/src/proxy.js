// M3 Phase 2 / M1 — redirection des URL pilotes SANS préfixe de langue vers /{lang}/… (décisions D-02, D-03, N-2).
// Règle de langue : cookie hc_lang (seulement s'il existe déjà) > Accept-Language > fr (src/lib/lang.js). Aucun cookie n'est créé.
// Le matcher est ÉTROIT : seules les six routes pilotes passent ici ; API, uploads, _next, OAuth, QR, fichiers statiques,
// « / » et toutes les autres routes n'atteignent pas ce fichier. Le proxy ne lit ni session ni jeton et ne décide d'aucun accès.
import { NextResponse } from "next/server";
import { resolveLang } from "./lib/lang.js";
import { isExcludedFromLangRedirect, matchMigrated } from "./lib/migrated-routes.js";

export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  // Défense en profondeur : exclusions obligatoires, puis validation du paramètre par le registre (valeur invalide : servie telle quelle).
  if (isExcludedFromLangRedirect(pathname) || !matchMigrated(pathname)) return NextResponse.next();
  const lang = resolveLang({ cookie: request.cookies.get("hc_lang")?.value, acceptLanguage: request.headers.get("accept-language") });
  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${pathname}`;
  url.search = search; // requête conservée à l'identique ; l'ancre (#…) n'est jamais envoyée au serveur : le navigateur la garde
  const res = NextResponse.redirect(url, 307); // temporaire (D-09 : 308 non décidé)
  res.headers.set("Cache-Control", "private, no-store");
  res.headers.set("Vary", "Cookie, Accept-Language");
  return res;
}

// Littéral statique exigé par Next ; un test de contrat vérifie qu'il est strictement égal à PROXY_MATCHER (registre).
export const config = { matcher: ["/infos", "/h/:slug", "/formations", "/formations/:id(\\d+)", "/connexion", "/compte"] };
