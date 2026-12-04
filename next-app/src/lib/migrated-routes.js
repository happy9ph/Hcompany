// M3 Phase 2 / M1 — REGISTRE des routes migrées sous /{lang}/… (source unique du proxy, de l'adaptateur de navigation et des tests).
// Une route n'est migrée que si elle figure ici ET existe sous src/app/[lang]/. Aucune autre route n'est préfixée par la langue.
// Paramètres PROVISOIRES (décision N-3, à réévaluer au raccordement du backend — aucune valeur ne vient du backend).
export const LANGS = ["fr", "en"];

// /h/:slug — liste fermée : les 9 slugs de SLUG_BY_KEY et les 5 alias de KEY_BY_SLUG (src/port/data/hServicePages.js).
// Un test de contrat vérifie l'égalité avec ces données. Toute autre valeur : 404 sans rendu (dynamicParams = false).
export const H_SLUGS = [
  "transport-bus", "transport-colis", "logement", "restaurant", "tourisme", "learning", "money", "translate", "shopping",
  "commerce", "h-commerce", "h-shopping", "bus", "colis",
];

// /formations/:id — entier positif sans zéro initial, plafond 99 999. Les identifiants négatifs de démonstration (-1…-5)
// restent servis par la route historique (décisions C-06 / B-4) : ils ne sont jamais acceptés ici.
export const FORMATION_ID_PATTERN = /^[1-9][0-9]{0,4}$/;
export const FORMATION_MAX_ID = 99999;
export const FORMATION_REVALIDATE = 3600; // secondes (provisoire)

export const isValidFormationId = (id) => typeof id === "string" && FORMATION_ID_PATTERN.test(id);
export const isKnownHSlug = (slug) => typeof slug === "string" && H_SLUGS.includes(slug);

// Les six routes pilotes. `pattern` : forme Next ; `valid(params)` : le paramètre est-il accepté ?
export const MIGRATED_ROUTES = [
  { pattern: "/infos", render: "ssg", re: /^\/infos$/, valid: () => true },
  { pattern: "/h/:slug", render: "ssg", re: /^\/h\/([^/]+)$/, valid: (m) => isKnownHSlug(m[1]) },
  { pattern: "/formations", render: "ssg", re: /^\/formations$/, valid: () => true },
  { pattern: "/formations/:id", render: "isr", re: /^\/formations\/([^/]+)$/, valid: (m) => isValidFormationId(m[1]) },
  { pattern: "/connexion", render: "ssg", re: /^\/connexion$/, valid: () => true },
  { pattern: "/compte", render: "ssg", re: /^\/compte$/, valid: () => true },
];

/**
 * Le chemin (sans préfixe de langue, sans requête ni ancre) désigne-t-il une route migrée dont le paramètre est valide ?
 * Retourne la route ou null. Pur : aucun accès à Next.
 */
export function matchMigrated(pathname) {
  if (typeof pathname !== "string") return null;
  for (const r of MIGRATED_ROUTES) {
    const m = pathname.match(r.re);
    if (m && r.valid(m)) return r;
  }
  return null;
}

// Matcher du proxy : liste STATIQUE (exigée par Next). Étroit à dessein (décision N-2) : seules les six routes pilotes ;
// `:id(\\d+)` écarte /formations/bouquets, /formations/inscription, /formations/-1… qui n'atteignent donc jamais le proxy.
export const PROXY_MATCHER = ["/infos", "/h/:slug", "/formations", "/formations/:id(\\d+)", "/connexion", "/compte"];

// Exclusions obligatoires de toute redirection linguistique (défense en profondeur : contrôlées aussi dans la fonction du proxy).
const EXCLUDED_PREFIXES = ["/api/", "/uploads/", "/_next/", "/oauth-callback", "/qr/"];
export function isExcludedFromLangRedirect(pathname) {
  if (typeof pathname !== "string") return true;
  if (pathname === "/api" || pathname === "/uploads" || pathname === "/_next") return true;
  if (EXCLUDED_PREFIXES.some((p) => pathname.startsWith(p))) return true;
  const last = pathname.split("/").pop() || "";
  return last.includes("."); // fichiers statiques et ressources techniques (favicon.ico, robots.txt, sitemap.xml, manifest…)
}

/** Chemin absolu de l'application → avec préfixe de langue si (et seulement si) c'est une route migrée valide. */
export function localizePath(path, lang) {
  if (typeof path !== "string" || !LANGS.includes(lang)) return path;
  const m = path.match(/^(\/[^?#]*)([?#].*)?$/);
  if (!m) return path; // relatif, ancre seule, externe (http:, mailto:, tel:, //hôte…)
  if (m[1].startsWith("//")) return path;
  if (isExcludedFromLangRedirect(m[1])) return path;
  return matchMigrated(m[1]) ? `/${lang}${m[1]}${m[2] ?? ""}` : path;
}

/** Retire le préfixe /fr ou /en d'un chemin (pour l'état actif des liens et useLocation). */
export function stripLang(path) {
  return typeof path === "string" ? path.replace(/^\/(fr|en)(?=\/|$)/, "") || "/" : path;
}
