# Rapport M1 — Fondations (M3-P2-M1)

**Exécution selon** `M3_P2_M1_CADRAGE_FINAL_v5.md` — autorisation écrite du propriétaire (4 déc. 2026, 22:34 Lusaka).
**Statut : ACCEPTED WITH PERFORMANCE RESERVATION — OWNER APPROVED (décision du propriétaire, 5 déc. 2026, voir §13.4). C-08 n'est PAS satisfait au sens strict ; la réserve ci-dessous doit rester visible et être prise en compte lors de toute validation de performance ultérieure.**

> **Réserve de performance (C-08) — deux écarts récurrents documentés :** `/fr|en/infos` à 20 connexions : 88,0 % du débit de référence ; `/money/facture/EX-1` à 100 connexions : 89,5 % du débit de référence (seuil : ≥ 90 %). Seuils C-08 inchangés ; ces résultats ne constituent pas un passage complet de C-08. Architecture actuelle = celle de la mission corrective (§13, commit `7299c94`) : dossiers de langue statiques `fr/` et `en/`, contrôle des ids par le proxy, plus aucun rewrite. Performance : le résultat B-1 initial était NON VALIDÉ (9 dépassements sur 18, §6) ; après la mission corrective, C-08 donne **0/18** (campagne 1), **3/18** (répétition) puis **2/18** (campagne finale renforcée, 5 instances) : critère **non satisfait de façon stable** (deux points récurrents sous le seuil de débit), voir §13.3. Le verdict reste au propriétaire. Statut de clôture de la mission : `M1_FINAL_C08_VALIDATION_COMPLETED — AWAITING_OWNER_DECISION` (ne signifie pas que M1 est validée). Rien n'est mergé ni déployé ; la PR #35 reste Draft.
**Mise à jour B-1 (5 déc. 2026)** : le propriétaire a pris acte du résultat NON VALIDÉ, conservé intégralement les seuils C-08, autorisé une investigation technique en lecture seule et cette mise à jour documentaire. Aucune correction technique n'est appliquée ni autorisée.
**Écarts E-a et E-b : décisions du propriétaire du 5 déc. 2026 (01:03)** — E-a : équivalence sémantique acceptée **pour M1 uniquement, sous conditions** (la garantie octet pour octet n'est **pas** déclarée satisfaite) ; E-b : les deux rewrites acceptés comme **exception de configuration propre à M1**, sous conditions. Voir §10 et §11.
**Version corrigée** après la revue de conformité du 5 déc. 2026 (journal des corrections : §12).

- Branche : `m3-p2-m1-foundations` (base : `nextjs-m3-ux-ui` @ `05ff2e0`)
- Draft PR : https://github.com/happy9ph/Hcompany/pull/35 (voir §8)
- Vite (`../src`) et tout fichier hors `next-app/` : **0 fichier modifié** (147 fichiers de la PR, tous sous `next-app/`). `src/app/api` inchangé.
- **Limite d'attestation (A7)** : « backend intact » ne porte que sur le diff de ce dépôt. Le dépôt `hcompany_backend` n'a fait l'objet d'aucune opération de cette mission, mais son état n'a pas été examiné ici.

---

## 0. Architecture actuelle (après la mission corrective du 5 déc. 2026)

| Élément | État actuel |
|---|---|
| Routes migrées | Un dossier statique par langue : `src/app/fr/…` et `src/app/en/…` (9 fichiers chacun : layout racine, `(home)` + `infos`, `(port)` + `formations`, `formations/[id]`, `connexion`, `compte`, `h/[slug]`). Les pilotes réexportent les pages `(legacy)`. Il n'existe plus de segment dynamique `[lang]`. URL publiques inchangées (`/fr/…`, `/en/…`). |
| Langue | Constante du dossier (`const lang = "fr"` ou `"en"`) ; `<html lang>` en découle ; aucune lecture de cookie ni d'en-tête. Langue inconnue ou en casse différente (`/xx`, `/FR`) : aucun dossier, **404 natif** `no-store`, aucune entrée de cache. |
| Proxy (`src/proxy.js`) | Redirige (307, `private, no-store`) les 6 routes pilotes sans préfixe ; **7ᵉ motif de matcher** : un id de formation invalide sous `/fr|/en` est réécrit vers `/__id-formation-invalide` (404 sans rendu ni cache). Motif et fonction `isInvalidFormationPath` dans `src/lib/migrated-routes.js`. |
| `next.config.mjs` | Flag `globalNotFound` ; **plus aucun rewrite de formation** (seuls `/api/v1` et `/uploads` si `API_ORIGIN` est valide). |
| Adaptateur de navigation | `src/port/router.jsx` lit la langue dans le chemin (`usePathname()`), pas dans un paramètre d'URL. |
| ISR `formations/[id]` | `dynamicParams = true`, `revalidate = 3600`, `generateStaticParams` vide ; `isValidFormationId` + `notFound()` en seconde protection. |
| Tests | `m1-foundations.test.js` et `lang.test.js` portés sur ce contrat ; `scripts/verify-m1-casse.mjs` (casse, ISR, disque). |

Les sections §2 à §12 décrivent le travail de M1 tel que livré initialement : lorsqu'une description concerne `[lang]` ou les deux rewrites, elle est signalée **« (architecture initiale, remplacée au §13) »**. Les rapports et données historiques (`M3_P2_M1_RAPPORT_*`, `docs/m3/data/*`) ne sont pas réécrits.

## 1. Branche et commits (18 commits confirmés par le propriétaire + 1 commit de clôture documentaire + 1 commit de mise à jour documentaire B-1 = 20 ; du plus ancien au plus récent)

| Commit | Objet |
|---|---|
| d06ae49 | Déplacer l'existant dans le groupe `(legacy)` sans changer les URL |
| 31b3664 | Racine `[lang]` et registre des routes migrées |
| 784549a | Six pages pilotes sous `[lang]` (réexports des pages historiques) |
| adcdd05 | Proxy de langue à matcher étroit (6 pilotes), piloté par le registre |
| fef4008 | Layout `(neutral)` sans page et `global-not-found` |
| 92a7586 | Adaptateur de navigation centralisé (préfixe de langue) |
| e1f877b | Tests : 3 réécrits (langue), 8 adaptés (chemins), nouveaux tests |
| dfb4bd4 | 404 réel et sans cache pour ids et langues invalides ; proxy sans reconstruction de la requête |
| 22c3739 | Lien « Devenir partenaire » via l'adaptateur ; scripts navigateur / routes privées / performance |
| 0163cd2 | Routes privées avant/après (47/47) ; vérification des aperçus adaptée |
| 466f8c4 | Mesures de performance brutes, série 1 |
| 68c9f7b, 20d54d0 | Données partielles de la série 2 (run interrompu) puis retrait |
| 21be6d1 | Mesures de performance brutes, série 2 complète |
| 2cdc5d1 | Rapport final, TTFB et vérification HTTP à froid |
| e2726bc | Lien de la Draft PR dans le rapport |
| 630ff87 | Rapport corrigé après revue (A1–A7), vérification `standalone`, éléments de décision E-a / E-b |
| f1f8cb8 | Statuts E-a / E-b selon la décision du propriétaire, tableau §5.3, décompte des commits (18e commit) |
| 244d904 | Clôture documentaire : remplacement des formulations « options pour votre décision » par une mention d'historique ; décompte mis à jour. Documentation seulement |
| (commit de mise à jour B-1) | Intégration du rapport de clôture B-1 (NON VALIDÉ) et de l'investigation. Ce rapport seul modifié ; son hash figure dans la livraison (un fichier ne peut pas contenir le hash de son propre commit) |

**Commits de la mission corrective (postérieurs aux 20 commits ci-dessus)** : `7299c94` (code : dossiers `fr/` et `en/`, proxy, suppression des rewrites, défaut de casse), `3ec99b8` (rapport correctif et données), puis le commit documentaire de la répétition C-08 (ce rapport, `M3_P2_M1_C08_REPEAT_RAPPORT.md`, données `docs/m3/data/m1-corrective-repeat/`). La table ci-dessus décrit les commits d'origine ; les lignes `31b3664` et `784549a` parlent de `[lang]` au titre de l'architecture initiale (§0).

## 2. Fichiers

**Déplacés (108, `git mv`, contenu identique à 100 %)** : toutes les routes historiques → `src/app/(legacy)/…`. `src/app/api/` et `globals.css` restent en place. `layout.jsx` → `(legacy)/layout.jsx` (R098 : seul l'import `../globals.css` change).

**Créés (code)** : `src/lib/migrated-routes.js` (registre) ; `src/proxy.js` ; `src/app/fr/**` et `src/app/en/**` (9 fichiers chacun : layout racine ; `(home)` layout + `infos` ; `(port)` layout + `formations`, `formations/[id]`, `connexion`, `compte`, `h/[slug]` ; créés initialement sous `src/app/[lang]/`, renommés par la mission corrective) ; `src/app/(neutral)/layout.jsx` ; `src/app/global-not-found.jsx`.

**Modifiés** : `next.config.mjs` (flag `globalNotFound` ; les 2 rewrites 404 initiaux ont été supprimés par la mission corrective) ; `src/port/router.jsx` ; `src/port/context/LanguageContext.jsx` ; `src/port/components/sections/ExploreServices.jsx` ; `docs/m3/PORT_DIVERGENCES.md` ; `scripts/verify-routes.mjs` ; `scripts/verify-previews.mjs`.

**Tests** : `tests/m1-foundations.test.js`, `tests/m1-router.test.jsx` (nouveaux) ; `tests/lang.test.js`, `tests/guardrails.test.js`, `tests/previews.test.js`, `tests/routes.test.js` (modifiés).

**Scripts créés** : `verify-m1.mjs`, `verify-m1-browser.mjs`, `verify-private-routes.mjs`, `perf-m1.mjs`, `perf-analyze.mjs`. **Modifiés** : `verify-routes.mjs` (chemin `(legacy)`), `verify-previews.mjs` (écart g).

**Données brutes** (`docs/m3/data/`) : `m1-perf-raw-2026-12-04.json` (série 1), `m1-perf-raw-2026-12-04-serie2.json` (série 2), `m1-ttfb-2026-12-05.txt`, `m1-verify-http-2026-12-05.json`, `m1-private-routes-before-REF-D.json`, `m1-private-routes-after-M1.json`, `m1-verify-http-standalone-2026-12-05.json` (vérification à froid du build `standalone`), `m1-ea-location-octets-2026-12-05.txt` (preuve E-a). Les deux JSON de mesures ne sont **pas modifiés** ; le complément de traçabilité est au §6.

## 3. Tests

`vitest run` : **151 / 151 passent** (91 originaux conservés + 60 nouveaux). **Aucun test supprimé, ignoré ni contourné.**

- **3 tests réécrits** (`tests/lang.test.js`, décision C-04) : « layouts racine posent `<html lang>` », « layouts du port transmettent la langue », « aucune création de cookie ». Les assertions d'origine sur les routes historiques sont **conservées telles quelles** ; des assertions `[lang]` sont ajoutées (langue lue depuis `params`, aucune lecture de cookie/en-tête, langue inconnue → 404). La création de cookie est contrôlée par une regex spécifique cookie sur `proxy.js` et le registre (le proxy pose légitimement des en-têtes de cache).
- **8 tests adaptés (chemins seulement)** : `routes.test.js`, `previews.test.js`, `guardrails.test.js` pointent vers `src/app/(legacy)`.

### 3.1 Tableau avant / après par fichier (v5 §6.2, §10.4)

| Fichier | Avant (`05ff2e0`) | Après | Traitement |
|---|---|---|---|
| `config.test.js` | 6 | 6 | inchangé |
| `geo.test.js` | 4 | 4 | inchangé |
| `m3-ui.test.js` | 7 | 7 | inchangé |
| `port-divergences.test.js` | 3 | 3 | inchangé (son `describe.skipIf(!hasVite)` est antérieur à M1 et **s'exécute**, `../src` étant présent) |
| `theme.test.jsx` | 4 | 4 | inchangé |
| `guardrails.test.js` | 7 | 7 | **3 adaptés** (chemins) |
| `previews.test.js` | 3 | 3 | **1 adapté** (chemins) |
| `routes.test.js` | 15 | 15 | **4 adaptés** (chemin `appDir`) |
| `lang.test.js` | 42 | 42 | **3 réécrits** (voir 3.2) |
| `m1-foundations.test.js` | — | 55 | nouveau |
| `m1-router.test.jsx` | — | 5 | nouveau |
| **Total** | **91** | **151** | 91 conservés + 60 nouveaux ; 0 échec, 0 ignoré, 0 supprimé |

Les 8 adaptés : `guardrails.test.js` (3 tests dont le corps référence les chemins d'aperçu, `app/` et `app/page.jsx`), `previews.test.js` (1 : « les 4 aperçus passent par PageRenderer »), `routes.test.js` (4 : fichier de chaque page, `PageRenderer` par page, absence d'appel réseau, pages techniques temporaires). **Seules des chaînes de chemin changent** (`app/…` → `app/(legacy)/…`) ; aucune assertion n'est retirée ni relâchée (diff relu ligne à ligne). Le rattachement exact de chaque ligne modifiée à son test est déduit du corps des tests, non d'un rejeu avec l'ancien chemin.

### 3.2 Les 3 tests réécrits (`lang.test.js`, C-04) — assertion d'origine → remplaçante

| Test (titre d'origine) | Assertions d'origine | Remplaçantes |
|---|---|---|
| « le layout racine lit la langue de la requête et la pose sur `<html lang>` » | `src/app/layout.jsx` : contient `getRequestLang()` ; contient `<html lang={lang}` ; ne contient pas `<html lang="fr"` | **Conservées à l'identique** sur `(legacy)/layout.jsx` ; **ajoutées** sur `[lang]/layout.jsx` : `const { lang } = await params`, `<html lang={lang}`, aucun `getRequestLang`/`next/headers`/`cookies(`/`headers(`, `LANGS.includes(lang)) notFound()` |
| « les layouts du port transmettent la langue du serveur au fournisseur » | 3 layouts (`(home)`, `(port)`, `app`) : `lang={await getRequestLang()}` | **Conservées** sur les 3 layouts de `(legacy)` ; **ajoutées** sur les 2 layouts `[lang]` : `const { lang } = await params`, `lang={lang}`, aucun `getRequestLang` |
| « aucune création de cookie côté serveur (lecture seule) » | 3 fichiers (`lang.js`, `lang-server.js`, `layout.jsx`) : aucun `cookies().set`, `.set(`, `Set-Cookie`, `cookieStore.set` | **Même regex d'origine** sur ces fichiers, étendue à `[lang]/layout.jsx` ; pour `proxy.js` et `migrated-routes.js`, regex **limitée aux cookies** (`cookies().set`, `cookies.set`, `Set-Cookie`, `cookieStore.set`), car le proxy utilise légitimement `headers.set` pour `Cache-Control` et `Vary` |

La seule assertion plus étroite que l'originale est la dernière ligne (portée limitée à deux fichiers qui n'existaient pas avant M1) ; aucune assertion d'origine n'a été affaiblie pour un fichier d'origine.

## 4. Vérifications N-6 (a–d)

| | Résultat |
|---|---|
| N-6a — `dynamicParams` | **Actuel** : les pages pilotes sont sous des dossiers statiques ; seul `h/[slug]` porte `dynamicParams = false` (avec `generateStaticParams` sur les 14 slugs) ; `[id]` : `true`, `generateStaticParams` vide, validation `isValidFormationId` sinon `notFound()`. *(Architecture initiale : `dynamicParams=false` page par page, impossible au niveau du layout `[lang]`.)* |
| N-6b — ids/langues invalides | **Actuel** : id invalide sous `/fr|/en` → réécriture par le proxy vers une route inexistante ; langue inconnue ou en casse différente → aucun dossier, 404 natif. Dans les deux cas `Cache-Control: private, no-cache, no-store`, **aucune entrée de cache créée** (272 URL invalides, 0 fichier : `verify-m1-casse`). *(Architecture initiale : 2 rewrites `next.config` ; ils laissaient `/FR/formations/<id>` créer des entrées ISR, défaut corrigé au §13.)* |
| N-6c — volume ISR | ≈ 29 Ko / entrée (id × langue, mesure `verify-m1` actuelle ; ≈ 31 Ko à l'origine) ; **pire cas 199 998 entrées ≈ 5,8 Go (actuel) / 6,2 Go (initial)** (ids 1–99999 × 2 langues) — risque documenté, borné par `FORMATION_MAX_ID` et le motif d'id. |
| N-6d — `(neutral)` | Layout sans page **accepté par le build**, aucun repli nécessaire. |

## 5. SSG / ISR / cache (build neuf + démarrage à froid, `verify-m1` en premier)

`verify-m1` : **286 OK, 0 échec**. `verify-m1-browser` : 61 OK. `verify-routes` : 1959 OK. `verify-previews` : 56 OK. `verify-lang` : 78 OK. `verify-hydration` : 570 chargements (95 routes × 2 langues × 3), **0 erreur** console/hydratation. Routes privées sans session : **47/47 identiques avant/après**, 0 requête non-GET.

- **SSG** : 36 pages pré-générées (FR/EN × pilotes/slugs), `x-nextjs-cache: HIT`, `s-maxage=31536000`, aucun `Set-Cookie`.
- **ISR** `/formations/:id` : 0 pré-générée ; 1ʳᵉ requête MISS, suivantes HIT, `s-maxage=3600, stale-while-revalidate`.
- **404** : slug inconnu, langue inconnue, id invalide (hors motif `^[1-9][0-9]{0,4}$`) → 404 sans cache serveur (liste exacte des cas dans `verify-m1.mjs`).
- **Redirections** : 307, `Cache-Control: private, no-store`, `Vary: Cookie, Accept-Language`, ordre cookie `hc_lang` > Accept-Language > `fr`, aucun cookie créé. `/` inchangé ; `/fr` et `/en` → 404 (conforme v5).
- **Exclusions** : `/api/`, `/uploads/`, `/_next/`, `/oauth-callback`, `/qr/` hors proxy ; P3 et neutres : `no-store`, inchangés.
- **Incident de mesure** : une première passe HTTP faite sur un cache *déjà chaud* (> 1 h) a signalé 6 « échecs » ISR (HIT→HIT / STALE→STALE), **artefact d'ordre d'exécution** ; refaite à froid → 0 échec. Le même artefact s'est reproduit deux fois pendant la vérification `standalone` (cache chaud par des requêtes préalables, puis ancien serveur resté actif sur le port) ; seule la passe à froid sur un serveur neuf est retenue.

### 5.1 Build `standalone` (A1 — v5 §6.3 Build, §9.1)

Méthode : `API_ORIGIN=http://127.0.0.1:4100 NEXT_PRIVATE_STANDALONE=true npm run build`, copie de `.next/static` dans `.next/standalone/.next/static`, démarrage `PORT=3100 node server.js` (aucune modification de code ni de configuration).

| Vérification | Résultat |
|---|---|
| Build | succès ; `.next/standalone/server.js` produit |
| `verify-m1` à froid, serveur `standalone` neuf (lancé depuis le dossier `standalone` pour que les compteurs de cache lisent son `.next`) | **286 OK, 0 échec** — ISR MISS → HIT, 36 pages SSG, N-6a/b/c/d, 404, exclusions ; N-6c : ≈ 30 995 o / entrée (identique à `next start`) |
| `npm run verify:proxy` (relais `/api/v1`, `/uploads`, `Set-Cookie`, multipart jusqu'à 30 Mo, en-têtes de sécurité) | **34 OK, 0 échec** |
| 307 sur `/infos`, `/formations/1`, `/connexion?x=1` | `Cache-Control: private, no-store`, `Location` relatif (`/en/infos`) sur le fil |

Données : `m1-verify-http-standalone-2026-12-05.json`. Le build `standalone` est donc fonctionnel sur ce périmètre.

### 5.2 404 temporaires pendant M1 (v5 §8.1, §10.8)

Tous répondent **404** avec page 404 affichée et `noindex` (19 URL testées dans `verify-m1`, section E) ; `Cache-Control: private, no-cache, no-store` relevé sur 10 d'entre elles (`/fr`, `/fr/restaurant`, `/xx/infos`, `/fr/h/inconnu`, `/en/h/demo`, `/fr/formations/0|abc|100000`, `/en/formations/-3`, `/de/formations`) :
`/fr`, `/en` ; `/fr|en/<route non pilote>` (`/fr/app`, `/en/app`, `/fr/restaurant`, `/en/money`, `/fr/oauth-callback`, `/fr/qr/EX-1`) ; langue inconnue (`/xx/infos`, `/de/formations`) ; clé de `/h/` inconnue sous préfixe (`/fr/h/inconnu`, `/en/h/demo`) ; id de formation hors format sous préfixe (`/fr/formations/0`, `-1`, `00001`, `100000`, `bouquets`, `abc` ; `/en/formations/-3`). Les URL **sans** préfixe correspondantes restent servies par `(legacy)` sans changement (ex. `/formations/-1`, `/h/inconnu`, `/h/demo` : 200, non redirigées).

### 5.3 En-têtes HTTP par classe (v5 §5.3, §10.7 — relevé sur le build `standalone`)

| Classe | Exemples | Statut | `Cache-Control` | `x-nextjs-cache` | `Vary` | `Set-Cookie` |
|---|---|---|---|---|---|---|
| SSG (36 pages) | `/fr/infos`, `/fr/h/learning`, `/fr/formations` | 200 | `s-maxage=31536000` | HIT | (a) | 0 |
| ISR (id valide) | `/fr/formations/1` | 200 | `s-maxage=3600, stale-while-revalidate=31532400` | HIT (1re requête : MISS) | (a) | 0 |
| Redirection du proxy | `/infos`, `/formations/1` | 307 | `private, no-store` | — | `Cookie, Accept-Language` | 0 |
| P3 (historique) | `/money/facture/EX-1`, `/shopping/mes-commandes/EX-1` | 200 | (b) | — | (a) | 0 |
| Neutre (historique) | `/qr/EX-1`, `/oauth-callback` | 200 | (b) | — | (a) | 0 |
| 404 temporaires | `/fr`, `/fr/restaurant`, `/xx/infos`, `/fr/h/inconnu`, `/fr/formations/abc` | 404 | (b) | — | (a) | 0 |

- (a) `Vary` émis par Next : `rsc, next-router-state-tree, next-router-prefetch, next-router-segment-prefetch, Accept-Encoding`.
- (b) `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`.
- Autres 404 relevées avec le même `Cache-Control` (b) : `/en/h/demo`, `/fr/formations/0`, `/fr/formations/100000`, `/en/formations/-3`, `/de/formations`.

Aucune donnée personnelle dans un cache partagé : les routes P3 et neutres sont `no-store`. Les en-têtes `Vary` des pages SSG/ISR sont ceux de Next (aucune supposition sur le CDN).

## 6. Performance — **NON VALIDÉE**

**Méthode** : 3 builds sur la même machine (REF-S = `3a5bffc` statique ; REF-D = `05ff2e0` dynamique ; M1), 3 tours entrelacés, médiane des tours, 3 000 requêtes par point à 20 et 100 connexions (**1 500 à 1 connexion**, mesure informative — écart avec v5 §7.1 consigné, A5), concurrence 1/20/100, **local, 2 vCPU, Node 22** — mesure relative, **pas** une garantie de production. Seuils approuvés (inchangés) : débit M1 ≥ 90 % de la référence **et** p95 ≤ 125 %. Pages pilotes vs REF-S ; P3/neutre vs REF-D. 0 erreur de requête dans les deux séries. Série 2 = répétition B-1, identique à la série 1.

### Résultats observés — pages statiques pilotes (débit M1/REF-S ; p95 M1/REF-S)

| Conc. | Route | Série 1 | Série 2 |
|---|---|---|---|
| 20 | `/infos` | 79 % ; 129 % ✗ | 85 % ; 116 % ✗ |
| 20 | `/formations` | 82 % ; 110 % ✗ | 86 % ; 111 % ✗ |
| 20 | `/connexion` | 83 % ; 115 % ✗ | 81 % ; 128 % ✗ |
| 20 | `/compte` | 83 % ; 113 % ✗ | 84 % ; 124 % ✗ |
| 100 | `/infos` | 86 % ; 122 % ✗ | 114 % ; 76 % ✓ |
| 100 | `/formations` | 86 % ; 111 % ✗ | 90 % ; 109 % ✓ |
| 100 | `/connexion` | 99 % ; 102 % ✓ | 80 % ; 133 % ✗ |
| 100 | `/compte` | 82 % ; 115 % ✗ | 79 % ; 110 % ✗ |

(✗ = au moins un seuil non tenu.)

- **Reproductible dans les deux séries** : `/infos`, `/formations`, `/connexion`, `/compte` à 20 connexions ; `/compte` à 100 connexions → **5 dépassements communs**.
- **Non reproduit** : `/infos` et `/formations` à 100 (dépassés en série 1 seulement), `/connexion` à 100 (série 2 seulement), `/money/facture/EX-1` à 20 (P3, 87 % en série 2 seulement ; 91 % en série 1).
- **Total** : 7 combinaisons dépassées en série 1, 7 en série 2 (composition différente).
- **Pages ISR pilotes** `/h/learning`, `/formations/1` : 224 à 344 % du débit de REF-S, p95 à 32–41 % (REF-S les rend dynamiquement ; comparaison favorable mais peu significative).
- **P3 / neutre vs REF-D** : dans les seuils sauf le point P3 ci-dessus (non reproduit).
- À concurrence 1 (informatif) : 81–108 % du débit REF-S selon la route.

### Traçabilité des mesures (complément A3 — les JSON bruts ne sont pas modifiés)

- **Ce que les JSON consignent** : Node v22.23.5, 2 CPU, URL des 3 serveurs, 3 000 requêtes, 3 tours, concurrences, heure de début (UTC : 21:09:18 série 1, 21:58:21 série 2). Ils **ne consignent pas** d'empreinte de commit ni d'identifiant de build.
- **REF-S et REF-D (vérifié a posteriori)** : les copies de build utilisées ont un `src/` et un `next.config.mjs` **identiques octet à octet** aux commits `3a5bffc` (REF-S) et `05ff2e0` (REF-D) (`git archive` comparé au dossier). Builds datés du 4 déc. 22:41 (REF-D) et 22:42 (REF-S).
- **M1 (non prouvé)** : le build M1 mesuré a été produit le 4 déc. à 22:55:43 (heure de Lusaka). La dernière modification de source (`ExploreServices.jsx`, 1 ligne) date de 22:55:23, soit **20 s avant la fin du build** ; elle a été commitée dans `22c3739` à 23:00:39. Il n'est **pas démontré** que le build mesuré contenait cette ligne, et son identifiant de build n'est pas conservé (le dossier `.next` a été reconstruit depuis). Les sources `src/` et `next.config.mjs` n'ont plus changé depuis `22c3739` (`git diff` vide). **L'empreinte du build M1 mesuré n'est donc pas établie** ; l'écart possible se limite à ce lien (qu'on ne sait pas lié au rendu des 4 pages statiques mesurées : non vérifié par mesure).
- Les séries ont été mesurées avant le rapport, sur les 3 serveurs `next start` actifs simultanément ; la série 2 a été relancée après un arrêt des serveurs (voir limites ci-dessous).

### Variabilité et limites

- Dispersion du débit entre tours jusqu'à **78 %** (max/min) sur certains points (série 1) ; l'écart observé de 15–20 % est du même ordre que le bruit de cette machine.
- Environnement : 2 vCPU partagés, client de charge et serveurs sur la même machine, 3 serveurs `next start` simultanés ; aucune isolation CPU. Le client de charge consomme du CPU en concurrence avec le serveur.
- Une première tentative de série 2 a été interrompue (serveurs arrêtés par l'environnement) ; relancée intégralement, données partielles retirées (visibles dans l'historique git, commits 68c9f7b / 20d54d0).

### TTFB et 307 (informatif, sans seuil bloquant — `m1-ttfb-2026-12-05.txt`, N = 40)

| | REF-S | REF-D | M1 |
|---|---|---|---|
| TTFB médian page statique | 2,0–2,8 ms | 3,7–9,1 ms | 2,1–3,1 ms (`/fr/…`) |
| 307 du proxy (`/infos`, `/formations/1`) | — | — | 1,4–2,4 ms |
| HTML `/infos` | 15,7 Ko | 15,7 Ko | 16,5 Ko |
| HTML autres pilotes | 10,6 Ko | 10,6 Ko | 11,3–11,4 Ko |

Le TTFB à requête unique est équivalent à REF-S ; le HTML M1 est ≈ 0,7–0,8 Ko plus lourd (cause non examinée).

### Hypothèses de la période historique — **non vérifiées à l'époque** (l'investigation ultérieure figure dans « Clôture B-1 »)

Distinct des observations ci-dessus : l'écart de débit sous charge pourrait venir (a) de l'arbre de layouts plus profond (`[lang]` → groupe → page), (b) du routage par préfixe, (c) du HTML plus lourd, ou (d) du seul bruit de mesure. **Aucune de ces hypothèses n'a été testée.** Une investigation éventuelle fera l'objet d'une décision distincte du propriétaire.

**Conclusion (état des séries historiques, 4–5 déc.) : les seuils approuvés ne sont pas tenus sur 5 combinaisons reproductibles. Aucun correctif appliqué, aucun seuil modifié.** La suspension de la validation a été traitée par B-1 : voir « Clôture B-1 » ci-dessous (résultat **NON VALIDÉ**).

### Clôture B-1 (5 déc. 2026) — résultat **NON VALIDÉ**

**M1 n'est pas validée globalement sur la performance.** Seuils C-08 inchangés (débit ≥ 90 % de la référence ; p95 ≤ 125 %). Les résultats historiques ci-dessus sont conservés tels quels et **ne sont pas mélangés** avec les nouvelles mesures (méthode différente).

**Nouvelle mesure comparative** (5 déc. 2026, 23:49Z → 00:34Z) : trois builds neufs construits depuis les commits `3a5bffc` (REF-S), `05ff2e0` (REF-D) et `244d904` (M1), empreintés (BUILD_ID, hash des sources, hash de `.next`, versions Node 22.23.5 / Next 16.4.6) avant et après la mesure ; serveurs `next start` épinglés sur le CPU 0, générateur de charge (client `http`, keep-alive) sur le CPU 1 (usage moyen 7,6 %, maximum 17,1 % ; steal ≈ 0,7 %) ; 5 tours, ordre des serveurs permuté, 3 000 requêtes à **toutes** les concurrences, médiane des tours ; 360 enregistrements, 1 requête en erreur sur 1 080 000. Une première passe a été invalidée (serveurs arrêtés par l'environnement pendant le tour 4) puis refaite entièrement ; ses fichiers sont conservés à part et non utilisés.

| Conc. | Route | Débit M1 / réf. | p95 M1 / réf. | Verdict |
|---|---|---|---|---|
| 20 | `/infos` | 117,5 % | 46 % | ok |
| 20 | `/h/learning` | 318 % | 25 % | ok |
| 20 | `/formations` | **89,9 %** | 103 % | **dépassé (limite)** |
| 20 | `/formations/1` | 323 % | 27 % | ok |
| 20 | `/connexion` | **80,9 %** | 122 % | **dépassé** |
| 20 | `/compte` | **77,7 %** | **130 %** | **dépassé** |
| 20 | `/money/facture/EX-1` (P3, vs REF-D) | **86,5 %** | 120 % | **dépassé** |
| 20 | `/shopping/mes-commandes/EX-1` (P3) | 91,3 % | 108 % | ok |
| 20 | `/qr/EX-1` (neutre) | 91,3 % | 111 % | ok |
| 100 | `/infos` | 141 % | 50 % | ok |
| 100 | `/h/learning` | 332 % | 25 % | ok |
| 100 | `/formations` | **79,9 %** | 107 % | **dépassé** |
| 100 | `/formations/1` | 302 % | 36 % | ok |
| 100 | `/connexion` | **75,9 %** | 117 % | **dépassé** |
| 100 | `/compte` | **80,5 %** | 120 % | **dépassé** |
| 100 | `/money/facture/EX-1` (P3) | **85,5 %** | 120 % | **dépassé** |
| 100 | `/shopping/mes-commandes/EX-1` (P3) | 90,1 % | 122 % | ok |
| 100 | `/qr/EX-1` (neutre) | **87,5 %** | 119 % | **dépassé** |

**Bilan : 18 points évalués, 9 dépassés** (tous sur le débit ; le p95 ne dépasse 125 % qu'à `/compte` à 20 connexions). Pages pilotes `/h/learning`, `/formations/1` (ISR) : 302–332 % du débit de REF-S. `/infos` n'est plus en dépassement (il l'était dans l'historique) : la référence REF-S y est instable (771 req/s ici, 1 079 dans l'investigation).

**Traçabilité.** Le build M1 de la période historique reste **non identifiable** (limite définitive, voir ci-dessus). Méthode obligatoire pour toute nouvelle mesure : build depuis un commit nommé (`git archive`), empreintes avant/après, vérification PID ↔ build ↔ port, script et commandes conservés avec leur SHA-256. Après la mesure, BUILD_ID et sources sont identiques pour les trois builds ; le hash de `.next` diffère pour REF-S et M1 à cause de pages écrites au premier rendu (constaté sur la liste des fichiers, sans comparaison octet à octet).

**Écart 1 500 / 3 000 requêtes.** Plafond de 1 500 à 1 connexion dans l'historique, 3 000 dans la nouvelle mesure : aucun effet démontrable ; niveau sans seuil.

**Investigation technique (lecture seule ; essais sur copies hors dépôt : M1 sans proxy, sans rewrites, sans les deux ; profil CPU ; contrôle sans compression).**

| Statut | Énoncé |
|---|---|
| **Démontré** | Le serveur est saturé (≈ 99 % du CPU 0) : le débit est borné par le coût CPU par requête. |
| **Démontré** | Pages pilotes statiques : M1 ≈ 1,05 ms de CPU par requête contre ≈ 0,82 ms pour REF-S (+28 %). |
| **Démontré (3 tours, copies)** | Les 2 rewrites de `next.config.mjs` (E-b) coûtent ≈ 0,07 ms par requête (≈ un tiers de l'écart). Le proxy n'a pas d'effet mesurable sur ces routes. |
| **Démontré** | Sans les deux, un écart ≈ +18 % de CPU par requête subsiste (la variante reste à 78–85 % de REF-S sur 7 des 8 points pilotes statiques) : les retirer ne suffirait pas. |
| **Démontré** | Les pages `/fr/…` sont plus lourdes (HTML +7 %, flux RSC +11 %, **+19 % compressé**) ; la compression gzip, faite à chaque requête, est le plus gros poste CPU des deux serveurs, mais n'explique pas l'écart relatif (le rapport M1/REF-S ne s'améliore pas sans compression). |
| **Démontré** | La mesure de REF-S est instable d'une passe à l'autre sur certains points (jusqu'à ≈ ±20 %). |
| **Hypothèse** | La structure `[lang]` + 3 layouts racine (32 routes dynamiques contre 26) alourdit la résolution de route/le rendu mis en cache ; non isolé. |
| **Hypothèse** | Le contenu de `[lang]/layout.jsx` et des providers explique la hausse de taille ; non isolé. |
| **Hypothèse** | L'écart P3/neutres de B-1 est en partie du bruit (+4 % de CPU par requête ; 91–103 % du débit dans l'investigation) ; non confirmé. |
| **Inconnu** | Comportement derrière l'hébergeur réel (compression par le CDN, autre moteur) : non mesurable sans déploiement. |

**Recommandations (non appliquées ; aucune correction n'est autorisée sans décision distincte) :** (1) clarifier le critère/l'environnement de mesure avant correction ; (2) alléger le poids de rendu de `/{lang}/…` après comparaison sur copie avec REF-S ; (3) reconsidérer les 2 rewrites regex (E-b interdit toute autre modification de `next.config.mjs` sans autorisation) ; (4) fiabiliser la mesure (≥ 5 tours, intervalle de confiance, référence dans la même passe) ; (5) isoler sur copie l'effet de la structure `[lang]`. Aucune de ces actions ne garantit à elle seule le respect de C-08.

**Données.** Les données brutes de B-1 et de l'investigation sont **hors dépôt** (dossier de travail de la session : mesure B-1, copies, profils CPU) ; elles ne sont pas committées par cette mise à jour (un seul fichier modifié). Les deux JSON bruts historiques du dépôt sont inchangés.

## 7. Écarts par rapport à v5

| # | Écart | Justification / effet |
|---|---|---|
| a | Intégrité des jetons vérifiée **sémantiquement**, pas octet par octet (v5 §6.3) — **ACCEPTÉ pour M1 uniquement, sous conditions** (décision du 5 déc.) | Voir §10 : octet pour octet démontré seulement dans la fonction du proxy ; **non démontré** de bout en bout (18/72 cas identiques sur HTTP réel). La garantie octet pour octet **n'est pas déclarée satisfaite**. |
| b | *(architecture initiale, remplacée au §13)* `next.config.mjs` : 2 rewrites ajoutés en plus du flag `globalNotFound` — **ACCEPTÉ comme exception de configuration propre à M1, sous conditions** (décision du 5 déc.) | Voir §11 (rewrites exacts, justification, nécessité, tests, portée de la règle 2). |
| c | *(architecture initiale)* `dynamicParams=false` posé **page par page**, pas au niveau layout | Au niveau layout il se propage et écrase le `true` de `[id]`. |
| d | `(neutral)` : layout sans page | Accepté par le build ; le repli prévu n'a pas été nécessaire. |
| e | `global-not-found` stable pour les URL non appariées | Le défaut `notFound()` ISR en 200 est indépendant et traité par (b). |
| f | `ExploreServices.jsx` : `<a href="/infos#rejoindre">` → `<Link>` | Nécessaire pour que le lien suive le préfixe de langue ; ligne ajoutée à `PORT_DIVERGENCES.md`. |
| g | `verify-previews.mjs` : autorise les GET de page/préchargement vers une route migrée préfixée | Assertion « aucune requête applicative ni écriture » conservée. |
| h | `Location` du 307 | Le proxy émet une URL absolue (test unitaire) ; **sur le fil HTTP, l'en-tête reçu est relatif** (`/en/infos`, observé sur le build `standalone`). Une version précédente de ce rapport disait « absolue » : corrigé. Une construction manuelle d'un `Location` relatif avait donné une erreur 500 pendant le développement (non rejouée). |
| i | 404 (slug/langue inconnus) | **Corrigé** : les 10 URL 404 dont les en-têtes ont été relevés sur le build `standalone` sont `private, no-cache, no-store` ; aucune des 2 200 URL invalides du test N-6b ne crée d'entrée de cache. La mention antérieure d'un `s-maxage` long sur certaines 404 n'est **pas reproduite** par cette vérification et est retirée. Comportement derrière un CDN non testé. |
| j | Risque disque ISR pire cas ≈ 6,2 Go | Voir N-6c ; documenté, non corrigé. |
| k | Continuité de langue à la frontière migré/historique | Discontinuité connue (ids de démo négatifs restent en historique) ; différée à H-Learning. |
| l | Tests : 3 réécrits + 8 adaptés | Voir §3.1 et §3.2 ; autorisé par C-04. |
| m | `LanguageContext.jsx` modifié (bascule de langue sous préfixe, cookie seulement si le consentement le permet) | Prévu par v5 §3.4 mais **non listé** dans la version précédente de ce rapport (A6) ; consigné dans `PORT_DIVERGENCES.md`. |
| n | `scripts/verify-routes.mjs` modifié (chemin `(legacy)`, 4 pilotes suivis après redirection) | Non listé auparavant (A6) ; sans effet sur le code applicatif. |
| o | Requêtes à 1 connexion : 1 500 au lieu de 3 000 | Non listé auparavant (A5) ; mesure informative, sans seuil. |
| p | Commentaire de code : `next.config.mjs` renvoie à `tests/config.test.js` pour la synchronisation du motif d'id ; le test réel est dans `tests/m1-foundations.test.js` | Commentaire inexact (non modifié : aucun changement de code) ; signalé pour correction ultérieure. |

**Non touchés** : authentification, sessions, protection de routes, paiements ; `/`, `/fr`, `/en` ; OAuth/QR ; aucun démarrage de M2 ni de H-Money/H-Food/H-Learning ; N-7 reste différé.

## 8. Draft PR

https://github.com/happy9ph/Hcompany/pull/35 — État : **Draft, ouverte**, base `nextjs-m3-ux-ui`, titre/statut « Performance non validée — validation suspendue selon B-1 ». PR #34 inchangée (reste Draft).

## 9. Recommandation

**M1 acceptée avec réserve** (statut retenu par le propriétaire). **Performance : NON VALIDÉ (clôture B-1, 5 déc. 2026) ; M1 n'est pas validée globalement.** Fonctionnellement conforme (tests, SSG/ISR, cache, 404, redirections, hydratation, routes privées, build `standalone`). La performance sous charge n'est pas validée (B-1 clôturée : NON VALIDÉ, 9 points sur 18 dépassés). E-a (pour M1 uniquement, sans déclarer l'octet pour octet satisfait) et E-b (exception de configuration propre à M1) sont acceptés sous conditions (§10, §11). **Aucune décision de merge ne peut être prise tant que la performance reste NON VALIDÉE et sans nouvelle décision écrite du propriétaire.**

---

## 10. E-a : intégrité des paramètres (octet pour octet vs sémantique) — **ACCEPTÉ POUR M1 UNIQUEMENT, SOUS CONDITIONS**

### Décision du propriétaire (5 déc. 2026, 01:03)

L'équivalence sémantique est acceptée **pour M1 uniquement**. La garantie octet pour octet **n'est pas déclarée satisfaite** pour M1. Conditions :

1. Les routes actuelles restent inchangées.
2. Aucune route qui lit ou traite des jetons ne peut être ajoutée au matcher sur cette seule base.
3. Avant toute extension du matcher à une route de ce type, un **test HTTP de bout en bout** devra démontrer la conservation des paramètres **octet pour octet**.
4. La transformation `%20` → `+` et ses limites restent documentées (ci-dessous).

Les alternatives examinées avant cette décision sont conservées ci-après **uniquement comme historique** ; elles ne sont plus des options ouvertes.

**Garantie du cadrage v5** : §6.3 « requête de `Location` identique octet pour octet » ; D-03 « paramètres conservés intégralement » ; §9.1 « jetons intacts ».

**Conclusion : la garantie octet pour octet n'est PAS démontrée de bout en bout.** Elle est démontrée pour le code du proxy seul ; sur HTTP réel, 54 des 72 cas relevés ne sont pas identiques octet pour octet. L'équivalence est démontrée, mais seulement au sens « paires nom/valeur décodées » (72/72), avec une réserve précise.

### Preuves disponibles

| # | Preuve | Résultat |
|---|---|---|
| P1 | Test unitaire (`m1-foundations.test.js`) : `proxy()` appelé directement, 6 routes × 8 formes de requête (48 cas) | **Octet pour octet identique** : le code du proxy ne modifie ni ne reconstruit la requête (`url.search` laissé tel que reçu). |
| P2 | `verify-m1` sur HTTP réel (30 combinaisons) | Paires décodées identiques, ordre et répétitions conservés ; **4** requêtes réécrites par Next avant le proxy. Critère **sémantique**. |
| P3 | Preuve brute du jour (`m1-ea-location-octets-2026-12-05.txt`) : requête envoyée **sans aucune normalisation côté client**, `Location` reçue comparée ; 6 routes pilotes × 12 formes = 72 cas, 2 passes identiques | **18/72 identiques octet pour octet** (3 formes sur 12) ; **72/72 identiques en paires décodées** (`URLSearchParams`). |

### Transformations observées (P3) — envoyé → reçu

| Envoyé | Reçu | Équivalence |
|---|---|---|
| `%c3%a9`, `%2b %2f %3d`, `%00%0a` | `%C3%A9`, `%2B %2F %3D`, `%00%0A` | Casse hexadécimale : équivalent pour tout décodeur |
| `~` ; `%7e%7E~` | `%7E` ; `%7E%7E%7E` | Décodage identique (`~`) : équivalent pour tout décodeur |
| `flag` ; `empty=&=novalue&flag` | `flag=` | Équivalent en analyse de formulaire (`URLSearchParams`) ; différent pour un code qui lit la chaîne brute |
| `x=1&&y=2` | `x=1&y=2` (paire vide supprimée) | Idem |
| `u=%20` ; `k=a%20b+c` | `u=+` ; `k=a+b+c` | Équivalent **seulement** en analyse de formulaire. **Non équivalent** pour un code qui applique `decodeURIComponent` seul : un `+` y reste un plus. |

**Où se produit la transformation** : avant l'exécution de la fonction du proxy (P1 conserve les octets, P3 non). Constaté pendant le développement (le proxy reçoit déjà une requête normalisée par Next) ; **non ré-isolé aujourd'hui** par un test dédié.

**Portée actuelle** : les composants des 6 routes pilotes (`SignIn`, `Account`, etc.) **ne lisent aucun paramètre de requête** (recherche dans le code). Les pages qui lisent des jetons (`/oauth-callback`, réinitialisation de mot de passe, candidature partenaire) ne sont **pas** dans le matcher du proxy : aucun lien à jeton ne traverse le proxy en M1. Le risque concret en M1 est donc faible ; la garantie du cadrage reste néanmoins littéralement non satisfaite.

### Historique des alternatives examinées (conservé pour mémoire ; décision prise, voir ci-dessus)

1. **Accepter l'équivalence sémantique**, en amendant le critère (§6.3, §9.1) : « paires nom/valeur décodées identiques », en consignant la réserve `%20` → `+`.
2. **Accepter pour M1 seulement**, et rendre obligatoire un test octet pour octet de bout en bout avant d'ajouter au matcher une route qui lit un jeton (M2 et suivantes).
3. **Exiger l'octet pour octet dès M1** : cela demanderait un autre mécanisme de redirection ou de ne pas rediriger les URL avec requête. **Aucune de ces voies n'a été testée** ; elle exigerait une autorisation de modifier le proxy ou la configuration.

Décision enregistrée : équivalence sémantique pour M1 uniquement (alternative 2), avec les conditions 1 à 4 ci-dessus. L'alternative 3 n'est pas retenue.

## 11. E-b : les deux rewrites de `next.config.mjs` — **ACCEPTÉS COMME EXCEPTION DE CONFIGURATION PROPRE À M1, SOUS CONDITIONS**

> **Section historique : ces deux rewrites ont été supprimés par la mission corrective (commit `7299c94`, §13).** Le contrôle des ids invalides est désormais fait par le proxy, et le défaut de casse décrit plus bas est corrigé. Le contenu ci-dessous est conservé comme historique de la décision E-b du 5 déc. 2026 et décrit l'architecture initiale ; la levée exceptionnelle de la condition 4 pour la mission corrective est consignée au §13.

### Décision du propriétaire (5 déc. 2026, 01:03)

Les deux rewrites sont autorisés comme **exception de configuration propre à M1**. Conditions :

1. **Conserver les tests de non-collision** (`m1-foundations.test.js` : complément exact du motif d'id, aucune route historique du manifeste interceptée, `dynamicParams` par page).
2. **Documenter explicitement la portée du deuxième rewrite** (voir « Portée de la règle 2 » ci-dessous).
3. **Toute future route historique susceptible d'être interceptée par ce rewrite doit être vérifiée avant son ajout.**
4. **Aucune modification supplémentaire du proxy ou de `next.config.mjs`** n'est autorisée à cette étape.

### Portée de la règle 2 (documentation explicite)

La règle 2, `/:lang((?!(?:fr|en)(?:/|$))[^/]+)/formations/:id`, s'applique à **toute URL à exactement trois segments** de la forme `/<segment1>/formations/<segment3>` dont le premier segment n'est ni `fr` ni `en` (avec ou sans barre finale) : la requête est envoyée vers une route inexistante et répond **404**, quel que soit `<segment3>`. Elle ne concerne ni `/fr/…` ni `/en/…` (règle 1, ids hors format seulement), ni les URL sans préfixe qui commencent par `/formations/…` (`/formations/5`, `/formations/5/regarder/2`, etc. : premier segment `formations`), ni les URL à quatre segments ou plus. Au moment de M1, **aucune route du manifeste (95 routes + redirections) n'a cette forme** (test de non-collision). **Une route historique future de la forme `/<segment>/formations/<x>` serait interceptée (404) et doit être vérifiée avant son ajout** ; cette vérification est une condition de la décision.

Éléments examinés avant la décision (conservés uniquement comme historique) :

### Le code exact (seule modification de configuration avec le drapeau `globalNotFound`)

```js
export const INVALID_FORMATION_ID_REWRITES = [
  { source: "/:lang(fr|en)/formations/:id((?![1-9][0-9]{0,4}(?:/|$))[^/]+)", destination: "/__id-formation-invalide" },
  { source: "/:lang((?!(?:fr|en)(?:/|$))[^/]+)/formations/:id", destination: "/__id-formation-invalide" },
];
// async rewrites() { return [...INVALID_FORMATION_ID_REWRITES, ...buildRewrites()]; }
```

La destination n'existe pas : la requête aboutit à un vrai 404 (via `global-not-found`). `buildRewrites()` (relais `/api/v1`, `/uploads`) est conservé à l'identique, placé après.

### Justification

- **Règle 1** : sous `/fr` ou `/en`, un id de formation hors format (`^[1-9][0-9]{0,4}$`, N-3) doit répondre **404 sans rendu ni entrée de cache** (N-3, N-6b ; v5 §5.2, §8.1).
- **Règle 2** : avec une langue inconnue (`/xx/formations/5`), la page `[id]` admettant tout id valide à la demande (ISR, `dynamicParams = true`) créerait sinon une entrée de cache par URL ; même traitement.

### Nécessité — ce qui a été constaté et essayé (pendant le développement ; **non rejoué aujourd'hui**)

| Tentative | Résultat constaté |
|---|---|
| `notFound()` dans la page ISR `[id]` (conservé comme seconde protection) | La 404 était mise en cache avec un statut **200** (soft-404 mis en cache) : insuffisant. |
| `dynamicParams = false` au niveau du layout `[lang]` | Se propage à `[id]` et écrase son `true` (N-6a) : inutilisable. |
| `dynamicParams = false` au niveau des pages SSG | Retenu pour `/infos`, `/formations`, `/connexion`, `/compte`, `/h/[slug]` (pas applicable à `[id]`, qui doit rester à la demande). |
| Rewrites ci-dessus | 404 réel, aucune entrée de cache. |

Rejouer « sans les rewrites » exigerait de modifier la configuration : non fait (interdit). **D'autres mécanismes n'ont pas été évalués** ; je ne peux donc affirmer que ces rewrites sont la seule solution, seulement que les deux autres voies essayées échouent.

### Résultats des tests associés (relevés du jour)

| Test | Résultat |
|---|---|
| `m1-foundations.test.js` — « le motif est le complément exact de `FORMATION_ID_PATTERN` » (26 échantillons + 3 244 ids de 1 à 120 000) | passe |
| `m1-foundations.test.js` — « 2 entrées, destination inexistante ; aucune route historique du manifeste n'est interceptée » | passe (0 route du manifeste ne correspond à la règle 2) |
| `m1-foundations.test.js` — « les 4 pages SSG et `/h/:slug` déclarent `dynamicParams = false` » (et le layout `[lang]` n'en déclare pas) | passe |
| `verify-m1` N-6b : 2 200 URL invalides (1 000 ids, 1 000 slugs, 200 langues) | **toutes 404** ; **aucune entrée** créée dans `.next/server/app` ni `.next/cache` |
| `verify-m1` N-6a : `/fr/formations/3` (id valide non pré-généré) = 200 ; `/h/learning` 200 et `/h/inconnu` 404 | OK |
| `verify-m1` section E : 19 URL 404 temporaires (page 404 affichée, `noindex`) | OK |
| Mêmes contrôles sur `next start` et sur le build `standalone` (à froid) | 286 OK, 0 échec chacun |

### Risques et limites à connaître

- **Portée de la règle 2** : elle s'applique à toute URL de la forme `/<segment>/formations/<x>` dont le premier segment n'est ni `fr` ni `en`. Aucune route actuelle du manifeste n'y correspond (test), mais **toute route historique future de cette forme serait interceptée** (404).
- Les rewrites s'exécutent avant les routes dynamiques : leur effet sur les ids valides est nul (complément exact du motif, testé).
- Commentaire inexact dans `next.config.mjs` (renvoie à `tests/config.test.js` ; le test est dans `m1-foundations.test.js`) : non corrigé (aucun changement de code).
- Les motifs sont synchronisés avec le registre par test, pas par construction : modifier `FORMATION_ID_PATTERN` sans mettre à jour la regex de la règle 1 fait échouer le test de complément.

**Historique des alternatives examinées (non ouvertes ; décision enregistrée : alternative 1, avec les conditions ci-dessus)** : (1) accepter les deux rewrites comme écart de configuration de M1 ; (2) les accepter avec la règle 2 restreinte (ou supprimée) si la protection « langue inconnue » est jugée non nécessaire en M1 — **non testé** ; (3) les refuser et demander une autre approche (non évaluée, à étudier avec autorisation).

## 12. Journal des corrections de ce rapport (après la revue de conformité)

| Réf. | Correction |
|---|---|
| A1 | Vérification `standalone` + `verify:proxy` exécutées (§5.1) : 286 OK / 0 échec et 34 OK / 0 échec. |
| A2 | Ajouts : tableau avant/après des tests et correspondance des 3 réécrits (§3.1–3.2), liste des 404 temporaires (§5.2), en-têtes HTTP par classe (§5.3). |
| A3 | Complément de traçabilité (§6) : REF-S/REF-D vérifiés identiques aux commits ; build M1 mesuré **non prouvé** (empreinte absente, build 20 s après la dernière modification de source). JSON bruts non modifiés. |
| A4 | Nombre de commits corrigé (§1) : 16 au moment de la revue, 17 après le commit `630ff87`, **18** avec le commit portant cette version (vérifié sur la PR #35). |
| A5 | « 3 000 requêtes par point » précisé : 1 500 à 1 connexion (§6, écart o). |
| A6 | Écarts m et n ajoutés (§7). |
| A7 | Limite d'attestation « backend » ajoutée (en-tête). |
| Autres | Écart h corrigé (`Location` relatif sur le fil) ; écart i corrigé (404 `no-store`, mention d'un `s-maxage` retirée) ; écarts a et b : marqués « non acceptés » dans la version `630ff87`, puis **acceptés sous conditions pour M1** par la décision du 5 déc. (01:03) ; écart p ajouté (commentaire inexact). |

Aucune modification du code applicatif, de la configuration, des seuils, ni des JSON bruts de mesures ; aucune nouvelle mesure de performance ; aucun merge ni déploiement.

**Version finale (décision du 5 déc. 2026, 01:03)** : statuts E-a et E-b mis à jour selon la décision du propriétaire ; tableau §5.3 corrigé (une cellule contenait des barres verticales qui cassaient les colonnes ; la colonne `Vary` est reportée en note) ; décompte des commits confirmé (18). **Toutes les données brutes et tous les résultats existants sont conservés** ; aucun code, aucune configuration, aucun seuil, aucune mesure.

**Clôture documentaire M1 (instruction du 5 déc. 2026, 01:08)** : formulations « options pour votre décision » remplacées par une mention d'historique (§10, §11) ; décisions E-a / E-b enregistrées ; hash du commit f1f8cb8 ajouté au §1 ; décompte : 18 commits confirmés + 1 commit de clôture documentaire = 19. Aucun code, aucune configuration, aucun seuil, aucune mesure ; les deux JSON bruts de performance sont inchangés.

**Mise à jour B-1 (autorisation du 5 déc. 2026, « Suite M1 après B-1 »)** : ajout de « Clôture B-1 » (§6, résultat NON VALIDÉ) et de l'investigation technique ; en-tête, §1 (décompte : 20 commits), §9 mis à jour. **Conservés intacts** : décisions E-a et E-b (§10, §11), réserves documentaires, résultats historiques, statut Draft de la PR #35, les deux JSON bruts de performance. Aucun code, aucune configuration, aucun seuil modifié ; aucune correction technique appliquée.

**Mise à jour documentaire de la mission corrective (5 déc. 2026, « Poursuite de M1 »)** : ajout de la section « 0. Architecture actuelle » et du §13 ; descriptions de `[lang]` et des deux rewrites marquées « architecture initiale » (§2, §4, §7) ou « section historique » (§11) ; rapports et données historiques inchangés ; aucun fichier de code modifié.

## 13. Mission corrective et répétition indépendante de C-08 (5 déc. 2026)

**Statut : `M1_CORRECTIVE_C08_REPEAT_COMPLETED — AWAITING_OWNER_VALIDATION`. M1 reste NON VALIDÉE jusqu'à décision explicite du propriétaire.**

### 13.1 Ce qui a été fait (commit `7299c94`)
Architecture Mstat_px de l'étude A1–A4 : `src/app/[lang]` remplacé par `src/app/fr` et `src/app/en` (langue constante par dossier) ; contrôle des ids de formation invalides déplacé dans le proxy (7ᵉ motif de matcher) ; les deux rewrites E-b supprimés ; adaptateur de navigation lisant la langue dans le chemin ; défaut de casse (`/FR/formations/<id>` : 404 mis en cache et entrées ISR) corrigé. Le détail, les fichiers, les tests et la campagne figurent dans `M3_P2_M1_CORRECTIVE_RAPPORT.md` ; la répétition dans `M3_P2_M1_C08_REPEAT_RAPPORT.md`. La condition E-b n°4 (aucune autre modification de `src/proxy.js` ni `next.config.mjs`) a été levée **pour cette mission seulement** ; elle s'applique de nouveau.

### 13.2 Conditions E-b dans l'architecture actuelle
1. Tests de non-collision : conservés et portés (`isInvalidFormationPath` n'intercepte aucune route du manifeste ; 825 URL comparées à M1 d'origine, 819 identiques, 6 écarts = variantes de casse corrigées). 2. Portée : seuls les ids hors format sous `/fr` et `/en` sont réécrits ; une langue inconnue n'a plus de règle (aucun dossier, 404 natif). 3. Les formes `/<segment>/formations/<x>` ont été vérifiées sur 38 segments historiques : identiques. 4. Voir ci-dessus.

### 13.3 Résultats C-08 après correction (seuils inchangés : débit ≥ 90 %, p95 ≤ 125 % ; 3 instances par build, 5 tours, médiane des instances)

| | Code corrigé | M1 d'origine (même campagne) |
|---|---|---|
| Campagne 1 (11:41–13:15 UTC) | **0 / 18** | 7 / 18 |
| Répétition indépendante (13:27–15:14 UTC, builds neufs) | **3 / 18** : `/infos` à 20 (88,0 % / p95 125,4 %), `/money/facture` à 100 (83,1 %), `/qr` à 20 (85,4 %) | 6 / 18 |

Dispersion entre instances jusqu'à 36 % ; CPU par requête des pages pilotes : −12,9 % (campagne 1) et −11,3 % (répétition) par rapport à M1 d'origine ; routes P3/neutres sans gain. Les 18 points détaillés, les empreintes (12 builds par campagne), les données brutes et les limites : `M3_P2_M1_C08_REPEAT_RAPPORT.md` ; `docs/m3/data/m1-corrective/` et `docs/m3/data/m1-corrective-repeat/`.

### 13.4 Tests (build neuf, commit `3ec99b8`)
Vitest 154/154 ; `verify-m1` 286 OK ; `verify-m1-casse` 25 OK (272 URL invalides, 0 fichier créé) ; `verify-routes` 1 959 OK ; navigateur 61 OK ; hydratation 570 chargements sans erreur ; langue 78 OK ; aperçus 56 OK ; routes privées 0 écart ; `verify-proxy` 34 OK. Non exécutés : ESLint (pas de configuration), hébergeur réel, navigateurs autres que Chromium.

### 13.5 Recommandation
Ne pas déclarer M1 validée sur C-08 : le critère n'est pas reproductible (0/18 puis 3/18), bien que la correction soit saine et améliore nettement la performance. Options pour le propriétaire (aucune appliquée) : accepter avec réserve documentée ; exiger une preuve plus robuste (≥ 5 instances par build, ou preview de l'hébergeur visé) ; autoriser une optimisation ciblée des routes P3/neutres et de `/infos`.

### 13.3 Campagne finale renforcée (5 instances, 5 déc. 2026, soir)

**Statut : `M1_FINAL_C08_VALIDATION_COMPLETED — AWAITING_OWNER_DECISION`. Ce statut ne signifie pas que M1 est validée ; M1 reste NON VALIDÉE jusqu'à décision explicite du propriétaire.**

Rapport complet : `docs/m3/M3_P2_M1_C08_FINAL_RAPPORT.md` ; données : `docs/m3/data/m1-final-c08/`. Aucun code, aucun seuil modifié (sources identiques à `7299c94`).

| | C1 (3 inst.) | C2 (3 inst.) | C3 (5 inst.) |
|---|---|---|---|
| Code corrigé : dépassements sur 18 | 0 | 3 | **2** |
| M1 d'origine | 7 | 6 | 6 |

Points récurrents du code corrigé : `/infos` à 20 connexions (débit 88,0 % en C2 et C3) et `/money/facture/EX-1` à 100 connexions (90,6 / 83,1 / 89,5 %). Le critère C-08 n'est donc pas satisfait au sens strict. Recommandation : options 1 (dérogation documentée), 2 (optimisation ciblée) ou 3 (mesure sur l'hébergeur visé), à décider par le propriétaire ; aucune n'est appliquée.

### 13.4 Décision du propriétaire (5 déc. 2026, 21:55 Lusaka)

**Statut enregistré : ACCEPTED WITH PERFORMANCE RESERVATION — OWNER APPROVED.**

- Le critère strict C-08 n'est pas considéré comme pleinement satisfait. Les seuils d'origine ne sont pas modifiés et les résultats ne doivent pas être présentés comme un passage complet de C-08.
- Réserve à maintenir visible dans la documentation de clôture M1 et à prendre en compte lors des validations de performance suivantes : (1) `/fr|en/infos`, 20 connexions : 88,0 % du débit de référence ; (2) `/money/facture/EX-1`, 100 connexions : 89,5 % du débit de référence.
- La décision autorise la **préparation** de M2 (analyse, plan, critères d'acceptation, risques), sur la branche Next.js actuelle, l'application Vite restant le repli figé. Elle n'autorise ni merge (PR #35 incluse), ni déploiement en production, ni remplacement du frontend de production, ni modification du backend, ni implémentation de M2 sans nouvelle autorisation écrite.
- La PR #35 reste Draft, non mergée.

