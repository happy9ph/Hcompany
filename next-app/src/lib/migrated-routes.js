// M3 Phase 2 / M1 — REGISTRE des routes migrées sous /{lang}/… (source unique du proxy, de l'adaptateur de navigation et des tests).
// Une route n'est migrée que si elle figure ici ET existe sous src/app/fr/ et src/app/en/ (un dossier statique par langue). Aucune autre route n'est préfixée par la langue.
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

// M2-A / T3 — listes FERMÉES (provisoires, à refixer au raccordement du backend). Un test de contrat vérifie l'égalité avec les données.
// /services/:slug : les 5 slugs de SERVICES_META (src/port/data/services.js).
export const SERVICE_SLUGS = ["cybersecurite", "developpement", "design", "infrastructure", "maintenance"];
// /partenaires/:slug : les slugs de PARTNER_META SAUF h-learning et u-study, qui sont des routes statiques distinctes
// (u-study : migrée en T2 ; h-learning : hors M2-A, servie sans préfixe). Aucune collision possible avec le segment dynamique.
export const PARTNER_SLUGS = ["lukondo", "confismila"];
export const isKnownServiceSlug = (slug) => typeof slug === "string" && SERVICE_SLUGS.includes(slug);
export const isKnownPartnerSlug = (slug) => typeof slug === "string" && PARTNER_SLUGS.includes(slug);

export const isValidFormationId = (id) => typeof id === "string" && FORMATION_ID_PATTERN.test(id);
export const isKnownHSlug = (slug) => typeof slug === "string" && H_SLUGS.includes(slug);

// Les six routes pilotes (M1) puis les routes du lot M2-A déjà migrées (T1 : /interpretation). `pattern` : forme Next ; `valid(params)` : le paramètre est-il accepté ?
export const MIGRATED_ROUTES = [
  { pattern: "/infos", render: "ssg", re: /^\/infos$/, valid: () => true },
  { pattern: "/h/:slug", render: "ssg", re: /^\/h\/([^/]+)$/, valid: (m) => isKnownHSlug(m[1]) },
  { pattern: "/formations", render: "ssg", re: /^\/formations$/, valid: () => true },
  { pattern: "/formations/:id", render: "isr", re: /^\/formations\/([^/]+)$/, valid: (m) => isValidFormationId(m[1]) },
  { pattern: "/connexion", render: "ssg", re: /^\/connexion$/, valid: () => true },
  { pattern: "/compte", render: "ssg", re: /^\/compte$/, valid: () => true },
  // M2-A / T1 : première route du lot transversal (publique, sans jeton, statique).
  { pattern: "/interpretation", render: "ssg", re: /^\/interpretation$/, valid: () => true },
  // M2-A / T2 : pages publiques statiques (contenu réexporté sans modification ; textes légaux en français sous /en, limite D-11 documentée).
  { pattern: "/confidentialite", render: "ssg", re: /^\/confidentialite$/, valid: () => true },
  { pattern: "/conditions", render: "ssg", re: /^\/conditions$/, valid: () => true },
  { pattern: "/creer-un-compte", render: "ssg", re: /^\/creer-un-compte$/, valid: () => true },
  { pattern: "/bienvenue", render: "ssg", re: /^\/bienvenue$/, valid: () => true },
  { pattern: "/partenaires/u-study", render: "ssg", re: /^\/partenaires\/u-study$/, valid: () => true },
  // M2-A / T3 : routes dynamiques à liste fermée (SSG, dynamicParams = false : toute autre valeur → 404 sans rendu ni cache sous /fr|/en,
  // et URL nue servie telle quelle par la route historique, comme /h/:slug).
  { pattern: "/services/:slug", render: "ssg", re: /^\/services\/([^/]+)$/, valid: (m) => isKnownServiceSlug(m[1]) },
  { pattern: "/partenaires/:slug", render: "ssg", re: /^\/partenaires\/([^/]+)$/, valid: (m) => isKnownPartnerSlug(m[1]) },
  // M2-A / T5 : coque /app (page d'accueil SEULEMENT : /app/money, /app/factures… restent sans préfixe) et pages à accès restreint.
  // Les gardes d'accès sont celles des pages historiques, réexportées sans changement (D-08). Pages privées : rendu dynamique conservé (no-store).
  { pattern: "/app", render: "ssg", re: /^\/app$/, valid: () => true },
  { pattern: "/dashboard", render: "dynamic", re: /^\/dashboard$/, valid: () => true },
  { pattern: "/settings", render: "dynamic", re: /^\/settings$/, valid: () => true },
  { pattern: "/admin", render: "dynamic", re: /^\/admin$/, valid: () => true },
  { pattern: "/agent", render: "dynamic", re: /^\/agent$/, valid: () => true },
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
// `:id(\\d+)` (six premières entrées) écarte /formations/bouquets, /formations/inscription, /formations/-1… qui n'atteignent donc jamais le proxy.
// Septième entrée (M1 corrective, ex-rewrite E-b n°1) : sous /fr ou /en, un identifiant de formation hors format atteint le proxy, qui le
// réécrit vers une route inexistante (vrai 404, aucun rendu, aucune entrée de cache). Le motif est SYNCHRONISÉ avec FORMATION_ID_PATTERN
// (test de contrat). Les identifiants valides n'atteignent pas le proxy : aucun coût pour /fr/formations/12. Une langue inconnue
// (/xx/formations/5) ou une langue en majuscules (/FR/…) ne correspond à aucun dossier : 404 natif de Next, sans rendu ni cache.
export const INVALID_FORMATION_ID_MATCHER = "/:lang(fr|en)/formations/:id((?![1-9][0-9]{0,4}(?:/|$))[^/]+)";
export const INVALID_FORMATION_ID_DESTINATION = "/__id-formation-invalide";
const INVALID_FORMATION_ID_PATH = /^\/(fr|en)\/formations\/([^/]+)$/i; // insensible à la casse : le matcher de Next l'est
/** /fr|en/formations/<id> avec un id hors format (quelle que soit la casse de la langue) → à réécrire vers un 404. */
export const isInvalidFormationPath = (pathname) => {
  const m = typeof pathname === "string" ? pathname.match(INVALID_FORMATION_ID_PATH) : null;
  return !!m && !isValidFormationId(m[2]);
};
// M2-A / T3 : motifs restreints aux valeurs de la liste fermée (synchronisés par test de contrat) : une valeur inconnue, et /partenaires/h-learning,
// n'atteignent jamais le proxy.
export const SERVICE_MATCHER = "/services/:slug(cybersecurite|developpement|design|infrastructure|maintenance)";
export const PARTNER_MATCHER = "/partenaires/:slug(lukondo|confismila)";
export const PROXY_MATCHER = ["/infos", "/h/:slug", "/formations", "/formations/:id(\\d+)", "/connexion", "/compte", "/interpretation",
  "/confidentialite", "/conditions", "/creer-un-compte", "/bienvenue", "/partenaires/u-study",
  SERVICE_MATCHER, PARTNER_MATCHER, "/app", "/dashboard", "/settings", "/admin", "/agent",
  INVALID_FORMATION_ID_MATCHER]; // M2-A : « /interpretation » (T1) ; T2 : 5 pages publiques statiques ; T3 : 2 listes fermées ; T5 : /app (exact) + 4 pages à accès restreint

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
