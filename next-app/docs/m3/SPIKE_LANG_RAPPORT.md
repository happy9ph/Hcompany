# Spike M3 — architecture linguistique « Option B » (`/fr`, `/en`)

Branche expérimentale **`spike/m3-lang-prefix`** (worktree isolé, partie de `nextjs-m3-ux-ui` @ `05ff2e0`). `nextjs-m3-ux-ui` et la PR #34 n'ont pas été modifiées ; aucune PR n'est ouverte pour cette branche ; rien n'est fusionné ni déployé.

## Verdict : RÉUSSI SOUS RÉSERVES
Le rendu statique par langue, le cache, l'hydratation, la navigation préfixée, la redirection et le démarrage en mode « standalone » fonctionnent sur les 6 routes. Les réserves (§10) portent sur ce qu'un prototype ne peut pas prouver : comportement d'un CDN réel, extension aux ~95 routes, tests existants à adapter. Aucune condition d'arrêt (§8 de l'autorisation) n'a été atteinte.

## 1. Routes testées et justification
Documentées **avant** les tests dans `docs/m3/SPIKE_LANG_ROUTES.md`.
| Route | Cas couvert |
|---|---|
| `/infos` | publique, groupe `(home)`, rendu serveur partiel |
| `/h/demo` | présentation de service, paramètre `[slug]` |
| `/formations` | route portée de Vite (`(port)`, coquille statique + rendu client) |
| `/formations/1` | route dynamique `[id]` + `generateStaticParams` |
| navigation interne | liens préfixés, bascule de langue |
| `/compte`, `/connexion` | pages privées / auth, chargement seul (aucune protection modifiée, aucune connexion) |

## 2. Architecture expérimentale
- `src/app/[lang]/layout.jsx` : **racine HTML** du sous-arbre ; `<html lang>` vient du paramètre d'URL (aucune lecture de cookie ni d'en-tête) ; `generateStaticParams` → `fr`, `en` ; langue inconnue → 404.
- `src/app/[lang]/(home)` et `(port)` : layouts qui passent `lang` au `PortProviders` ; 6 pages qui **réexportent** les pages existantes (aucune copie de composant).
- `src/proxy.js` (Next 16, runtime Node) : redirige **307** les URL sans préfixe, matcher limité aux 6 motifs ; décision : cookie `hc_lang` (s'il existe) > `Accept-Language` > `fr` (`src/lib/lang.js` de l'étape 3) ; `Cache-Control: private, no-store`, `Vary: Cookie, Accept-Language` ; aucun cookie créé.
- Pour avoir deux racines HTML, les routes existantes ont été **déplacées dans le groupe `(legacy)`** (déplacement de dossiers sans effet sur les URL : un groupe n'apparaît pas dans le chemin). Les routes hors spike sont inchangées.
- `src/port/router.jsx` : préfixe de langue ajouté aux liens, **limité aux 6 routes** ; `useLocation().pathname` et `NavLink` continuent de raisonner sans préfixe.
- `LanguageContext.switchLanguage` : sous un préfixe, navigue vers l'autre préfixe (pas de cookie nécessaire).
- `dynamicParams` : laissé à `true` ; `false` sur `[lang]` se propageait aux ids et provoquait un 404 sur tout id non prégénéré (corrigé, voir commit 2).

## 3. Fichiers créés ou modifiés
Créés : `src/app/[lang]/layout.jsx`, `[lang]/(home)/layout.jsx`, `[lang]/(home)/infos/page.jsx`, `[lang]/(port)/layout.jsx`, `[lang]/(port)/{compte,connexion,formations,formations/[id],h/[slug]}/page.jsx`, `src/proxy.js`, `docs/m3/SPIKE_LANG_ROUTES.md`, `scripts/spike-verify.mjs`, ce rapport.
Modifiés : `src/port/router.jsx`, `src/port/context/LanguageContext.jsx`, import `globals.css` du layout racine existant.
Déplacés (`git mv`) vers `src/app/(legacy)/` : `layout.jsx`, `providers.jsx`, `page.jsx`, `not-found.jsx`, `error.jsx`, `global-error.jsx`, `m1-check`, `m2-check`, `(home)`, `(port)`, `(site)`, `(auth)`, `(console)`, `app`. Non touchés : `src/app/api`, Vite, backend, `next.config.mjs`.

## 4. Commits de la branche expérimentale
| Commit | Contenu |
|---|---|
| `8b2520f` | `app/[lang]` SSG sur 6 routes, `proxy`, préfixage, bascule de langue, déplacement en `(legacy)` |
| `079d52c` | validation de la langue dans le layout (`dynamicParams` reste `true`) |
| `60cdb8a` | script de vérification navigateur |
| (suivant) | rapport |

## 5. Résultats FR et EN
`scripts/spike-verify.mjs` : **61 vérifications, 0 échec**, 3 chargements par URL, navigateur réglé sur la langue **opposée** à l'URL (l'URL doit l'emporter) :
- `<html lang>` toujours égal à la langue de l'URL ; textes attendus (« Se connecter » / « Sign in ») ;
- aucun marqueur de l'autre langue à aucune image affichée (anti-flash) ;
- aucune réponse HTTP ≥ 400 ;
- hors spike (`/restaurant`, `/oauth-callback`, `/qr/ABC123`, `/app`, `/dashboard`) : 200, **aucune redirection de langue**.
Redirections (curl) : `/infos` sans en-tête → `/fr/infos` ; `Accept-Language: en-GB` → `/en/infos` ; `de` → `/fr/infos` ; cookie `hc_lang=en` + `Accept-Language: fr` → `/en/…` ; cookie invalide → `Accept-Language` ; query string conservée ; `/formations/bouquets` non redirigée. 404 : `/xx/infos`, `/fr`, `/fr/restaurant`. Aucun `Set-Cookie` sur aucune réponse.

## 6. Rendu statique et cache
`next build` : les **12 URL** (6 routes × fr/en) sont marquées `●` (SSG). En-têtes de `/fr/infos`, `/en/formations/1`, etc. : `Cache-Control: s-maxage=31536000`, `x-nextjs-cache: HIT`, `x-nextjs-prerender: 1`, `Vary: rsc, next-router-state-tree, …`. Un id non prégénéré (`/fr/formations/2`) est rendu à la demande puis mis en cache (même en-tête ensuite). Les routes hors spike restent `ƒ` (dynamiques, étape 3). Les redirections ne sont pas cachées (`private, no-store`).

## 7. Hydratation
3 chargements × 12 URL = 36 chargements, **0 erreur de console ni d'hydratation**, y compris `/compte` et `/connexion`. Navigation interne : `/fr/infos` → lien « formations » → `/fr/formations` ; bascule « English » → `/en/formations`, avec le consentement **« essentiel seulement »** : **aucun cookie de langue créé** (seul `hc_consent`), `<html lang="en">`. Cela résout le défaut décrit dans l'étude (§3).

## 8. Performances — comparaison avec l'étape 3
Même session, même machine (2 vCPU, générateur de charge sur la même machine), build de production, 3000 requêtes, 0 erreur. « Base » = commit `3a5bffc` (statique, avant étape 3). **Mesures locales relatives, pas des garanties de production** ; les valeurs absolues varient d'une série à l'autre (jusqu'à ±30 % pour la base : 977 req/s dans l'étude, 745 ici), les rapports restent stables.
| Connexions | Base statique | Étape 3 (dynamique) | **Spike** |
|---|---|---|---|
| 1 : débit / p50 | 347 / 2,4 ms | 156 / 5,6 ms | **349 / 2,4 ms** |
| 20 : débit / p50 / p95 | 679 / 25 / 55 ms | 230 / 84 / 121 ms | **631 / 31 / 50 ms** |
| 100 : débit / p50 / p95 / p99 | 745 / 133 / 205 / 273 ms | 263 / 370 / 460 / 941 ms | **700 / 138 / 207 / 218 ms** |
| 100, `/en/infos` | | | 793 req/s, p50 123 ms |
| 100, `/formations` (spike : `/fr/formations`) | 683 req/s | 274 req/s | **797 req/s** |
TTFB séquentiel (40 requêtes, médiane / p95) : spike 1,1–1,2 ms / 1,4–1,9 ms ; base 1,2 / 3,3 ; étape 3 4,8 / 7,7. Redirection 307 : 1,1 ms ; sous charge (100 connexions, le client suit la redirection donc 2 requêtes par opération) 424 opérations/s. Lecture : le spike rejoint le niveau du statique d'origine ; le coût du `proxy` ne s'applique qu'aux URL sans préfixe.
**Production : non mesurée** (rien déployé). Avec un CDN, les pages statiques ne devraient plus solliciter l'origine ; à confirmer sur l'environnement réel.

## 9. Portabilité vers Hostinger
Sources consultées : documentation Hostinger « Next.js » et page « Next.js hosting ».
- Hostinger exécute Next.js **en mode serveur avec la sortie `standalone`** (Node ≥ 20) ; SSR, ISR, routes API, Server Actions et middleware s'exécutent à l'exécution ; images optimisées sans configuration ; export statique non pris en charge (`output: 'export'` est écrasé). Les offres « Node.js frameworks » listées incluent un CDN ; la documentation **ne décrit pas** son comportement de cache.
- **Testé ici** : build avec `output: standalone` (via `NEXT_PRIVATE_STANDALONE`, sans modifier la config) et démarrage de `node server.js` : `/fr/infos` et `/en/formations/1` en 200 avec `s-maxage`, `<html lang>` correct, redirection `proxy` 307 correcte, fichiers statiques servis, hors-spike 200. Fonctionne en local ; **non testé chez Hostinger**.
- Le spike n'introduit **aucune dépendance Vercel** : `proxy.js` tourne en runtime Node (pas de Edge), `generateStaticParams` s'appuie sur le système de fichiers, pas de fonction propriétaire.
- Dépendances Vercel **déjà présentes dans le projet** (hors spike) à traiter avant Hostinger : `src/app/api/geo/route.js` lit l'en-tête `x-vercel-ip-country` (absent hors Vercel → pays inconnu : prévoir un repli ou l'en-tête du CDN retenu) ; `NEXT_PUBLIC_VERCEL_ENV` (libellé d'environnement Sentry) ; `scripts/verify-proxy.mjs` ; `vercel.json` du projet Vite (en-têtes déjà repris dans `next.config.mjs`).
- Inconnus à vérifier chez Hostinger : prise en compte de `s-maxage`/`Vary` par leur CDN, cache ISR sur un seul serveur (système de fichiers local, non partagé), purge après déploiement, limites de ressources (la page indique 2 vCPU / 3 Go pour l'offre « Unlimited », « usage équitable »). Mon banc d'essai à 2 vCPU est de même ordre mais ne vaut pas garantie.

## 10. Risques, limites, problèmes non résolus
1. **Tests existants : 11 échecs sur 91** (80 passent) dans `guardrails`, `lang`, `previews`, `routes` : tous causés par le déplacement des dossiers en `(legacy)` (chemins `src/app/...` attendus), pas par un changement de comportement. À adapter dans une migration réelle (la structure finale serait un seul `app/[lang]`).
2. **Deux racines HTML** (prototype) : `not-found.jsx` personnalisé n'est plus la page 404 globale des URL inconnues (404 Next par défaut) ; `/fr` seul → 404. Disparaît avec une racine unique `[lang]`.
3. **Liens hors spike non préfixés** (ex. `/formations/bouquets`, id non numérique `/formations/-1`) : ils vont vers les routes existantes, donc fonctionnels, mais pas bilingues par URL. La migration complète demande de préfixer tout et de gérer les ~360 liens (298 `to=`, 62 `navigate`) via l'adaptateur.
4. **Ids dynamiques non prégénérés** : rendus à la demande puis **mis en cache indéfiniment** ; un visiteur pourrait créer beaucoup d'entrées de cache (`/fr/formations/<n'importe quoi>`) → croissance disque sur un hébergement mono-serveur. À borner (validation de l'id, `dynamicParams` par route, ou rendu dynamique pour ces routes).
5. **Comportement d'un CDN réel non testé** (Vercel et Hostinger) ; ordre `proxy`/cache, `Vary` et paramètre `_rsc` à vérifier sur l'environnement d'essai.
6. **SEO** : `canonical`, `hreflang`, sitemap bilingue non faits (hors spike) ; pas d'impact sur les protections d'accès, OAuth, QR (non touchés, hors matcher).
7. Les mesures sont locales, avec le générateur de charge sur la même machine ; ne pas les citer comme performances de production.
8. Le spike utilise `params` (async) pour `lang` ; `next/root-params` (documenté) n'a pas été essayé.

## 11. Respect des restrictions
Vite, backend, API, authentification et protections d'accès, OAuth, QR, redirections métier, données de production : non touchés. Aucune route supprimée dans la migration principale (déplacement uniquement dans la branche jetable). Aucun paiement, aucun déploiement, aucune fusion ; PR #34 inchangée et en Draft ; migration vers Hostinger et implémentation complète de l'option B : non commencées.

## 12. Recommandation pour la prochaine étape
Valider (ou refuser) l'extension de l'option B. Si validée, une étape distincte et autorisée : (a) racine unique `app/[lang]` pour toutes les routes ; (b) préfixage centralisé de tous les liens et exclusions du `proxy` (API, OAuth, QR, flux métier) avec tests de non-régression ; (c) borner les ids dynamiques ; (d) SEO (`canonical`/`hreflang`/sitemap) ; (e) adapter les 11 tests et scripts ; (f) test de charge et d'en-têtes sur l'environnement Vercel d'essai, puis sur un essai Hostinger avant tout choix d'hébergement ; (g) replacer `x-vercel-ip-country` par un repli portable. En parallèle, des décisions séparées : traduction du bandeau d'aperçu et des ~25 chaînes, et texte légal sur le stockage de la langue.
