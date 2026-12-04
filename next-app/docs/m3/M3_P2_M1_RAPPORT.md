# Rapport M1 — Fondations (M3-P2-M1)

**Exécution selon** `M3_P2_M1_CADRAGE_FINAL_v5.md` — autorisation écrite du propriétaire (4 déc. 2026, 22:34 Lusaka).
**Statut global : performance NON VALIDÉE — validation suspendue selon B-1.** Tout le reste des vérifications est vert. Rien n'est mergé ni déployé.

- Branche : `m3-p2-m1-foundations` (base : `nextjs-m3-ux-ui` @ `05ff2e0`)
- Draft PR : https://github.com/happy9ph/Hcompany/pull/35 (voir §8)
- Vite (`../src`) et backend : **0 fichier modifié** (`git diff` hors `next-app/` = vide). `src/app/api` inchangé.

---

## 1. Branche et commits (14, du plus ancien au plus récent)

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
| (dernier) | Ce rapport, TTFB et vérification HTTP à froid |

## 2. Fichiers

**Déplacés (108, `git mv`, contenu identique à 100 %)** : toutes les routes historiques → `src/app/(legacy)/…`. `src/app/api/` et `globals.css` restent en place. `layout.jsx` → `(legacy)/layout.jsx` (R098 : seul l'import `../globals.css` change).

**Créés (code)** : `src/lib/migrated-routes.js` (registre) ; `src/proxy.js` ; `src/app/[lang]/layout.jsx`, `[lang]/(home)/layout.jsx` + `infos/page.jsx`, `[lang]/(port)/layout.jsx` + `formations/page.jsx`, `formations/[id]/page.jsx`, `connexion/page.jsx`, `compte/page.jsx`, `h/[slug]/page.jsx` ; `src/app/(neutral)/layout.jsx` ; `src/app/global-not-found.jsx`.

**Modifiés** : `next.config.mjs` (flag `globalNotFound` + 2 rewrites 404) ; `src/port/router.jsx` ; `src/port/context/LanguageContext.jsx` ; `src/port/components/sections/ExploreServices.jsx` ; `docs/m3/PORT_DIVERGENCES.md` ; `scripts/verify-routes.mjs` ; `scripts/verify-previews.mjs`.

**Tests** : `tests/m1-foundations.test.js`, `tests/m1-router.test.jsx` (nouveaux) ; `tests/lang.test.js`, `tests/guardrails.test.js`, `tests/previews.test.js`, `tests/routes.test.js` (modifiés).

**Scripts créés** : `verify-m1.mjs`, `verify-m1-browser.mjs`, `verify-private-routes.mjs`, `perf-m1.mjs`, `perf-analyze.mjs`.

**Données brutes** (`docs/m3/data/`) : `m1-perf-raw-2026-12-04.json` (série 1), `m1-perf-raw-2026-12-04-serie2.json` (série 2), `m1-ttfb-2026-12-05.txt`, `m1-verify-http-2026-12-05.json`, `m1-private-routes-before-REF-D.json`, `m1-private-routes-after-M1.json`.

## 3. Tests

`vitest run` : **151 / 151 passent** (91 originaux conservés + 60 nouveaux). **Aucun test supprimé, ignoré ni contourné.**

- **3 tests réécrits** (`tests/lang.test.js`, décision C-04) : « layouts racine posent `<html lang>` », « layouts du port transmettent la langue », « aucune création de cookie ». Les assertions d'origine sur les routes historiques sont **conservées telles quelles** ; des assertions `[lang]` sont ajoutées (langue lue depuis `params`, aucune lecture de cookie/en-tête, langue inconnue → 404). La création de cookie est contrôlée par une regex spécifique cookie sur `proxy.js` et le registre (le proxy pose légitimement des en-têtes de cache).
- **8 tests adaptés (chemins seulement)** : `routes.test.js`, `previews.test.js`, `guardrails.test.js` pointent vers `src/app/(legacy)`.

## 4. Vérifications N-6 (a–d)

| | Résultat |
|---|---|
| N-6a — `dynamicParams` | `dynamicParams=false` **au niveau page** pour les pages SSG ; au niveau layout il se propage et écrase le `true` de `[id]` → inutilisable. `[id]` : `true`, `generateStaticParams` vide, validation `isValidFormationId` sinon `notFound()`. |
| N-6b — ids/langues invalides | 404 réel, `Cache-Control` sans cache serveur : 2 rewrites `next.config` (id invalide ; langue inconnue). Aucune entrée de cache créée par URL invalide. |
| N-6c — volume ISR | ≈ 30 995 octets / entrée (id × langue) ; **pire cas 199 998 entrées ≈ 6,2 Go** (ids 1–99999 × 2 langues) — risque documenté, borné par `FORMATION_MAX_ID` et le motif d'id. |
| N-6d — `(neutral)` | Layout sans page **accepté par le build**, aucun repli nécessaire. |

## 5. SSG / ISR / cache (build neuf + démarrage à froid, `verify-m1` en premier)

`verify-m1` : **286 OK, 0 échec**. `verify-m1-browser` : 61 OK. `verify-routes` : 1959 OK. `verify-previews` : 56 OK. `verify-lang` : 78 OK. `verify-hydration` : 570 chargements (95 routes × 2 langues × 3), **0 erreur** console/hydratation. Routes privées sans session : **47/47 identiques avant/après**, 0 requête non-GET.

- **SSG** : 36 pages pré-générées (FR/EN × pilotes/slugs), `x-nextjs-cache: HIT`, `s-maxage=31536000`, aucun `Set-Cookie`.
- **ISR** `/formations/:id` : 0 pré-générée ; 1ʳᵉ requête MISS, suivantes HIT, `s-maxage=3600, stale-while-revalidate`.
- **404** : slug inconnu, langue inconnue, id invalide (hors motif `^[1-9][0-9]{0,4}$`) → 404 sans cache serveur (liste exacte des cas dans `verify-m1.mjs`).
- **Redirections** : 307, `Cache-Control: private, no-store`, `Vary: Cookie, Accept-Language`, ordre cookie `hc_lang` > Accept-Language > `fr`, aucun cookie créé. `/` inchangé ; `/fr` et `/en` → 404 (conforme v5).
- **Exclusions** : `/api/`, `/uploads/`, `/_next/`, `/oauth-callback`, `/qr/` hors proxy ; P3 et neutres : `no-store`, inchangés.
- **Incident de mesure** : une première passe HTTP faite sur un cache *déjà chaud* (> 1 h) a signalé 6 « échecs » ISR (HIT→HIT / STALE→STALE), **artefact d'ordre d'exécution** ; refaite à froid → 0 échec.

## 6. Performance — **NON VALIDÉE**

**Méthode** : 3 builds sur la même machine (REF-S = `3a5bffc` statique ; REF-D = `05ff2e0` dynamique ; M1), 3 tours entrelacés, médiane des tours, 3 000 requêtes par point, concurrence 1/20/100, **local, 2 vCPU, Node 22** — mesure relative, **pas** une garantie de production. Seuils approuvés (inchangés) : débit M1 ≥ 90 % de la référence **et** p95 ≤ 125 %. Pages pilotes vs REF-S ; P3/neutre vs REF-D. 0 erreur de requête dans les deux séries. Série 2 = répétition B-1, identique à la série 1.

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

### Hypothèses — **non vérifiées** (aucune investigation menée, B-1)

Distinct des observations ci-dessus : l'écart de débit sous charge pourrait venir (a) de l'arbre de layouts plus profond (`[lang]` → groupe → page), (b) du routage par préfixe, (c) du HTML plus lourd, ou (d) du seul bruit de mesure. **Aucune de ces hypothèses n'a été testée.** Une investigation éventuelle fera l'objet d'une décision distincte du propriétaire.

**Conclusion : les seuils approuvés ne sont pas tenus sur 5 combinaisons reproductibles. La validation de performance reste suspendue. Aucun correctif appliqué, aucun seuil modifié.**

## 7. Écarts par rapport à v5

| # | Écart | Justification / effet |
|---|---|---|
| a | Intégrité des jetons vérifiée **sémantiquement**, pas octet par octet (v5 §6.3) | Next normalise/ré-encode la requête avant le proxy ; l'identité d'octets est impossible. 4 requêtes concernées, sémantiquement identiques. Une tentative de `Location` relatif a été annulée (HTTP 500). |
| b | `next.config.mjs` : 2 rewrites ajoutés en plus du flag `globalNotFound` | Sans eux, un id invalide ISR renvoyait 200 (soft-404 mis en cache). Rend N-6b tenable. |
| c | `dynamicParams=false` posé **page par page**, pas au niveau layout | Au niveau layout il se propage et écrase le `true` de `[id]`. |
| d | `(neutral)` : layout sans page | Accepté par le build ; le repli prévu n'a pas été nécessaire. |
| e | `global-not-found` stable pour les URL non appariées | Le défaut `notFound()` ISR en 200 est indépendant et traité par (b). |
| f | `ExploreServices.jsx` : `<a href="/infos#rejoindre">` → `<Link>` | Nécessaire pour que le lien suive le préfixe de langue ; ligne ajoutée à `PORT_DIVERGENCES.md`. |
| g | `verify-previews.mjs` : autorise les GET de page/préchargement vers une route migrée préfixée | Assertion « aucune requête applicative ni écriture » conservée. |
| h | `Location` du 307 absolue | Le relatif provoque une erreur 500. |
| i | 404 (slug/langue inconnus) : `s-maxage` possible côté CDN | Aucune entrée côté serveur ; à surveiller derrière un CDN. |
| j | Risque disque ISR pire cas ≈ 6,2 Go | Voir N-6c ; documenté, non corrigé. |
| k | Continuité de langue à la frontière migré/historique | Discontinuité connue (ids de démo négatifs restent en historique) ; différée à H-Learning. |
| l | Tests : 3 réécrits + 8 adaptés | Voir §3 ; autorisé par C-04. |

**Non touchés** : authentification, sessions, protection de routes, paiements ; `/`, `/fr`, `/en` ; OAuth/QR ; aucun démarrage de M2 ni de H-Money/H-Food/H-Learning ; N-7 reste différé.

## 8. Draft PR

https://github.com/happy9ph/Hcompany/pull/35 — État : **Draft, ouverte**, base `nextjs-m3-ux-ui`, titre/statut « Performance non validée — validation suspendue selon B-1 ». PR #34 inchangée (reste Draft).

## 9. Recommandation

**M1 acceptée avec réserve.** Fonctionnellement conforme (tests, SSG/ISR, cache, 404, redirections, hydratation, routes privées). La performance sous charge n'est pas validée ; aucune décision de merge ne peut être prise tant que le propriétaire n'a pas tranché la suite de B-1.
