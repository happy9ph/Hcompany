import { cache } from "react";
import { cookies, headers } from "next/headers";
import { resolveLang } from "@/lib/lang.js";

// Langue de la requête en cours (lecture seule : ne crée aucun cookie). Mise en cache par requête (React cache) :
// le layout racine et les layouts de groupe appellent cette fonction sans relire les en-têtes.
// Lire cookies()/headers() rend les routes concernées dynamiques (pas de pré-rendu statique) : voir docs/m3/M3_ETAPE3_RAPPORT.md.
export const getRequestLang = cache(async () => {
  const [c, h] = await Promise.all([cookies(), headers()]);
  return resolveLang({ cookie: c.get("hc_lang")?.value, acceptLanguage: h.get("accept-language") });
});
