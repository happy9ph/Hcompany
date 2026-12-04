// SPIKE M3 — redirection des URL sans préfixe de langue, UNIQUEMENT pour les 6 routes du prototype (voir matcher).
// Décision : cookie hc_lang (s'il existe déjà) > Accept-Language > fr (src/lib/lang.js). Aucun cookie n'est créé.
// Les autres URL (API, OAuth, QR, flux métier, routes hors spike) ne passent PAS par ce proxy.
import { NextResponse } from "next/server";
import { resolveLang } from "./lib/lang.js";

export function proxy(request) {
  const { pathname, search } = request.nextUrl;
  const lang = resolveLang({ cookie: request.cookies.get("hc_lang")?.value, acceptLanguage: request.headers.get("accept-language") });
  const url = request.nextUrl.clone();
  url.pathname = `/${lang}${pathname}`;
  url.search = search;
  const res = NextResponse.redirect(url, 307); // 307 : temporaire (jamais 308 avant validation, comme en M2)
  res.headers.set("Cache-Control", "private, no-store");
  res.headers.set("Vary", "Cookie, Accept-Language");
  return res;
}

export const config = { matcher: ["/infos", "/h/:slug", "/formations", "/formations/:id(\\d+)", "/connexion", "/compte"] };
