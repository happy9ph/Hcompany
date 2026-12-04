// Langue de la requête (M3 étape 3, décision du propriétaire du 4 décembre) :
//   1. cookie `hc_lang` s'il est valide ("fr" ou "en") ;
//   2. sinon, première langue prise en charge dans `Accept-Language` (ordre des priorités q, puis ordre d'apparition) ;
//   3. sinon "fr".
// Fonctions pures, sans accès à Next : testables seules. Aucun cookie n'est créé ici.
export const SUPPORTED_LANGS = ["fr", "en"];
export const DEFAULT_LANG = "fr";
const MAX_HEADER = 1000; // borne la taille analysée (en-tête fourni par le client)

/** "fr" | "en" si la valeur du cookie est valide, sinon null. */
export function validCookieLang(value) {
  if (typeof value !== "string") return null;
  let v = value.trim();
  try { v = decodeURIComponent(v); } catch { return null; }
  v = v.trim().toLowerCase();
  return SUPPORTED_LANGS.includes(v) ? v : null;
}

/** Première langue prise en charge d'un en-tête Accept-Language, ou null. */
export function langFromAcceptLanguage(header) {
  if (typeof header !== "string" || !header.trim()) return null;
  const items = header.slice(0, MAX_HEADER).split(",").map((part, index) => {
    const [tagRaw, ...params] = part.trim().split(";");
    const tag = (tagRaw || "").trim().toLowerCase();
    let q = 1;
    for (const p of params) {
      const t = p.trim();
      if (!/^q\s*=/i.test(t)) continue;
      const m = t.match(/^q\s*=\s*([0-9]+(\.[0-9]{0,3})?)$/i);
      q = m ? Number(m[1]) : 0; // priorité mal formée : la langue est ignorée
    }
    return { tag, q: Number.isFinite(q) ? q : 0, index };
  }).filter((x) => x.tag && x.tag !== "*" && x.q > 0 && /^[a-z]{1,8}(-[a-z0-9]{1,8})*$/.test(x.tag));
  items.sort((a, b) => b.q - a.q || a.index - b.index);
  for (const { tag } of items) {
    const primary = tag.split("-")[0];
    if (SUPPORTED_LANGS.includes(primary)) return primary;
  }
  return null;
}

/** Résolution complète : cookie valide > Accept-Language > "fr". */
export function resolveLang({ cookie, acceptLanguage } = {}) {
  return validCookieLang(cookie) ?? langFromAcceptLanguage(acceptLanguage) ?? DEFAULT_LANG;
}
