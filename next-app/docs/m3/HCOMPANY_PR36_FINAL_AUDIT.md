# HCOMPANY — Audit final de préparation à la fusion de la PR #36

- Dépôt : `happy9ph/Hcompany` · PR : #36 · Branche : `m2-a-transversal` → `main`
- HEAD audité : `888031b82b2a5f942df16554168c2d3e73c4fd23` · base `main` : `fe5247c6eb8a45ef08c215131be8b80df565d66d`
- Date : 6 décembre 2026, 22:05–22:20 UTC (7 décembre, 00:05–00:20, heure de Lusaka)
- Nature : **audit en lecture seule**. Aucun fichier du dépôt modifié (hors ce rapport, **non commité**), aucun commit, aucun push, aucune fusion, aucun changement Vercel, aucun déploiement. La PR reste en Draft.

Convention : « **Constaté** » = vérifié pendant cet audit par une commande ou un appel API cité en §C. « **Rapporté** » = repris d'un rapport existant sans revérification. « **Non vérifiable** » = hors de portée des outils de cet audit.

---

## A. Résumé exécutif

| Sujet | État constaté |
|---|---|
| **PR #36** | Ouverte, **Draft**, `mergeable: true`, `mergeable_state: clean`, tête = `888031b`, base `main` = `fe5247c`. 61 commits, 905 fichiers, +295 578 / −85. 0 revue, 0 commentaire de revue, 0 fil de revue, 0 relecteur demandé. Seul commentaire : le bot Vercel. |
| **CI** | Les deux exécutions de référence sont `success` sur `888031b` : push `47706553554` et pull_request `47706560371` (npm ci, 190/190 tests, build). Rejouées localement : `npm ci` OK, `npm test` 190/190, `next build` OK. |
| **Vite (code)** | La fusion ne modifie **aucun fichier Vite** : l'arbre fusionné (simulé par `git merge-tree`) est identique à `main` hors `next-app/`, à l'exception de l'ajout de `.github/workflows/nextjs-ci.yml`. Les 3 fichiers chatbot de la branche sont octet pour octet identiques à `main`. |
| **Vite (effets de bord)** | **Deux effets constatés de la seule présence de `next-app/` à la racine** : (1) le CSS de production Vite change (+5 039 octets, 68 classes ajoutées, 0 retirée) car Tailwind v4 analyse aussi `next-app/` ; (2) `npm test` à la racine du projet Vite **échoue** (exit 1) car Vitest y ramasse les tests de `next-app/`. |
| **Vercel** | Le projet `hcompany` (Vite) a produit un déploiement **Production** à chaque fusion dans `main` (10/10 observés) : la fusion de #36 déclenchera très probablement un **déploiement de production du Vite**. Pour `hcompany-next-preview` (Next), la branche de production et la commande Ignored Build Step **ne sont pas lisibles** : le risque d'un déploiement de production Next à la fusion **ne peut pas être exclu**. |
| **Next.js** | Build et tests verts, 0 vulnérabilité npm (complet et production), aucun secret trouvé, routes exclues D-02/D-03 non exposées sous préfixe (constaté en HTTP). Le socle n'est pas prêt pour la production (API/sessions non branchées, rendu client, `noindex`, routes techniques, contenus EN, réserves C-08…), ce qui est cohérent avec la PR et les rapports. |
| **Risque général** | **Fusion : MOYEN**, uniquement à cause des effets de bord sur le Vite et du déclenchement Vercel. Code Next : faible pour une intégration technique. **Production Next : ÉLEVÉ** (non prêt, attendu). |

**Décision recommandée (§D) : 2. READY WITH CONDITIONS.** Fusion possible seulement après traitement ou acceptation explicite des 4 conditions M-1 à M-4. La fusion dans `main` n'est **pas** une mise en production du Next.js, mais elle **déclenche une mise en production du Vite** sur Vercel.

---

## B. Matrice des constats

### B.1 Constats bloquants pour la fusion

| ID | Classification | Constat (preuve) | Risque | Recommandation (non exécutée) |
|---|---|---|---|---|
| M-1 | **BLOCKER MERGE** | **La fusion déclenche un déploiement de production du Vite.** Constaté par l'API Vercel : les 10 derniers déploiements `target: production` du projet `hcompany` (Vite, framework `vite`, racine = racine du dépôt d'après le bot Vercel) correspondent tous à des fusions dans `main` (#21 à #31, dernier : `fe5247c`). Le projet n'ignore pas les commits limités à `next-app/` : il a construit une Preview pour `ff54b29` (documentation Next uniquement), `7644a0e` et `888031b`. La mission interdit tout déploiement ; la fusion en provoque un, de fait. | Moyen | Avant la fusion, le propriétaire choisit explicitement : (a) accepter un redéploiement de production du Vite au moment de la fusion (après traitement de M-2), ou (b) configurer d'abord dans Vercel un Ignored Build Step ou la désactivation temporaire des déploiements auto de `hcompany`. Décision et réglage du tableau de bord : hors de portée de cet audit. |
| M-2 | **BLOCKER MERGE** | **Le bundle de production Vite n'est pas identique après fusion.** Constaté : `vite build` sur `main` et sur l'arbre fusionné. Le JS est identique aux empreintes de noms de fichiers près (288 fichiers, contenu normalisé égal). En revanche, `index-*.css` passe de 157 102 à 162 141 octets : **68 classes ajoutées, 0 retirée** (exemples : `lg:grid`, `dark:bg-amber-950/30`, `bg-latte-light`). Cause : `src/index.css` contient `@import "tailwindcss";` sans `source()` et Tailwind v4 analyse automatiquement tout le dépôt, `next-app/` compris. Aucun changement visuel n'est démontré, mais l'artefact de production change. Même effet pour `Dockerfile` (`COPY . .` sans `.dockerignore`). | Faible à moyen | Exclure `next-app/` de l'analyse Tailwind du Vite (par exemple `@source not "../next-app";` dans `src/index.css`), puis revérifier que le CSS est identique à celui de `main`. C'est une **modification Vite** : il faut l'approbation du propriétaire. Autre option : accepter explicitement ce delta. |
| M-3 | **BLOCKER MERGE** | **`npm test` du projet Vite échoue après fusion.** Constaté : `npx vitest run` à la racine donne **28/28 fichiers, 145/145 tests sur `main`**, puis **exit 1 sur l'arbre fusionné** : 40 fichiers, 10 en échec, 18 tests en échec, 205 réussis. Tous les échecs sont des fichiers `next-app/tests/*` (alias `@/`, chemins relatifs à `next-app/`). Cause : `vite.config.js` (bloc `test`) n'a pas d'`exclude` et Vitest ramasse `**/*.test.*`. Aucune CI Vite n'existe sur `main` : l'échec serait seulement local, mais c'est une régression de l'outillage Vite. | Moyen | Ajouter `exclude: [...configDefaults.exclude, "next-app/**"]` au bloc `test` de `vite.config.js`. C'est une modification Vite : approbation requise. Autre option : accepter explicitement. |
| M-4 | **À CONFIRMER** (bloquant tant que non confirmé) | **Comportement de `hcompany-next-preview` à la fusion.** Constaté : racine `next-app` (bot Vercel), framework `nextjs`. Tous ses déploiements depuis le 4 déc. (≈ 28 commits, toutes branches) sont `CANCELED` (« Canceled by Ignored Build Step »). Son seul déploiement `production` vient de `nextjs-m1-foundation` (`6a555a4`), créé 15 s après le projet, donc probablement l'import initial. Aucun push sur `main` depuis sa création : son comportement sur `main` n'a jamais été observé. **Non vérifiable** : la branche de production configurée, le texte de la commande Ignored Build Step, les commandes de build, l'activation des déploiements auto (l'API exposée ne les renvoie pas). | Moyen | Avant la fusion, le propriétaire relève dans le tableau de bord : Production Branch, Ignored Build Step, Build/Install Command, Root Directory. Si la branche de production est `main` et que la commande n'ignore pas `main`, la fusion **publiera le Next en production** sur `hcompany-next-preview.vercel.app` (protection Vercel SSO active `all_except_custom_domains`). |

### B.2 Constats bloquants pour la production (pas pour la fusion)

| ID | Classification | Constat | Référence | Risque | Travail nécessaire |
|---|---|---|---|---|---|
| P-1 | **BLOCKER PRODUCTION** | API et authentification réelles non branchées : `src/port/lib/api.js` rejette tout appel, `Usercontext.jsx` sans session. Constaté : la vérification `tests/guardrails.test.js` passe (aucun fetch dans le port). | `PORT_DIVERGENCES.md`, corps PR #36 | Élevé | Mission dédiée : raccordement API, sessions, cookie `refresh_token` via les rewrites same-origin, tests de bout en bout. |
| P-2 | **BLOCKER PRODUCTION** | Routes techniques temporaires servies : `/` (page « fondation »), `/m1-check`, `/m2-check` (200), `/m2-check/crash` (500 volontaire). Constaté en HTTP. Les fichiers portent « À SUPPRIMER avant toute mise en production ». | D-10, `(legacy)/page.jsx` | Moyen | Supprimer ces routes avant la production et décider du contenu de `/`, `/fr` et `/en` (D-02). |
| P-3 | **BLOCKER PRODUCTION** | Contenu de la page d'accueil : `/` n'est pas l'accueil réel, et `/fr`, `/en` renvoient 404 (constaté). Sur `/infos`, le HTML serveur ne contient que l'écran d'intro (rapporté, 451 caractères ; constaté : 452). | `SSR_SEO_ANALYSIS.md` §2, conflit C-4 | Élevé | Décision D-02 sur l'accueil, puis portage de son contenu. |
| P-4 | **BLOCKER PRODUCTION** | SEO et rendu serveur : `robots: noindex, nofollow` global (constaté dans `fr/layout.jsx`, `en/layout.jsx`, `(legacy)/layout.jsx` et dans le HTML). Les pages portées sont rendues côté client : HTML de 46 à 60 caractères visibles sans JS (`/fr/compte`, `/fr/conditions`, `/fr/interpretation`, constaté). Aucune page lisible sans JavaScript. | `SSR_SEO_ANALYSIS.md`, D-01/D-02, A11Y-09 | Élevé | Rendu serveur progressif (R1 du rapport SEO), retrait de `noindex` route par route, Open Graph. |
| P-5 | **BLOCKER PRODUCTION** | Traduction anglaise : contenu français sous `/en`, textes légaux compris (limite D-11 acceptée pour M2-A). Constaté aussi : le `<title>` serveur de `/fr/conditions` est « Terms Of Service — H-Company », un titre anglais sur une route française (corrigé côté client par HeadManager, rapporté). | `M3_P2_M2A_CLOTURE.md` §4, D-06 | Moyen | Traduction réelle et revue juridique des textes EN, puis cohérence des métadonnées serveur par langue. |
| P-6 | **BLOCKER PRODUCTION** | D-03 Accessibilité : 9 défauts suivis, 2 résolus (A11Y-07, A11Y-08), **7 ouverts** (dont 2 « Sérieuse » de contraste). La règle D-03 exige « Résolu » avant la mise en production des pages concernées. | `A11Y_DEFECTS_TRACKER.md` | Moyen | Corrections module par module et revue manuelle (clavier, lecteur d'écran, zoom 200 %). |
| P-7 | **BLOCKER PRODUCTION** | D-05 Licences et droits à l'image : 3 photos marquées « à vérifier », et `hero.jpg` montre des personnes identifiables (conflit C-9, rapporté). | `public/images/PHOTOS.md`, `M3_PHASE1_REPORT.md` | Moyen (juridique) | Preuves de licence et autorisations, ou remplacement. |
| P-8 | **BLOCKER PRODUCTION** | D-04 Cartes OpenStreetMap : aucun affichage de repli si les tuiles échouent, et tuiles jamais vérifiées hors bac à sable (rapporté ; cet audit ne l'a pas vérifié non plus). Concerne `/app/transport` et `/app/colis`, hors routes M2-A. | `M3_PHASE1_OWNER_DECISIONS.md` annexe A, `M3_PHASE1_REPORT.md` | Faible à moyen | Repli d'affichage, vérification réelle des tuiles, conformité à la politique d'usage OSM. |
| P-9 | **BLOCKER PRODUCTION** | D-08 Classifications d'accès : 9 routes « incertaines » attendent une décision du propriétaire (exemples : `/paiement/:offerId`, `/shopping/agence`, `/formations/:id/regarder/:lessonId`). Aucune règle d'accès modifiée par M2-A (constaté : les gardes sont des réexports des pages historiques). | `HCOMPANY_NEXTJS_ACCESS_MATRIX.md` §4, `M3_PHASE1_ACCESS_INVENTORY.md` | Moyen | Décisions du propriétaire avant le raccordement de l'API. |
| P-10 | **BLOCKER PRODUCTION** (selon la PR elle-même) | C-08 Performance : 4 réserves **acceptées par le propriétaire pour la clôture M2-A** : `/infos` à 20 et 100 connexions, `/money/facture/EX-1` à 100, `/compte` à 100 (sous surveillance, **pas une régression confirmée**). Seuils inchangés. Les mesures sont locales et ne décrivent pas la production. | `M3_P2_M2A_CLOTURE.md` §4, décisions du 6 déc. | Moyen | **Ne bloque pas la fusion.** Pour la production, la PR prévoit une « validation séparée des critères de performance ». Mesure en conditions réelles à prévoir le moment venu, sans nouvelle campagne dans le cadre actuel. |
| P-11 | **À CONFIRMER** | D-07 Pages privées et aperçus : les 4 aperçus sont étiquetés « Aperçu de conception — données fictives » (constaté par `previews.test.js`, et sur `/fr/dashboard` en HTTP). Rapporté : 5 pages privées sans invitation de connexion (conflit C-6), corrections « à valider ». Leur statut actuel n'a pas été retrouvé dans les rapports M2-A. | `M3_PHASE1_OWNER_DECISIONS.md` annexe A | Faible | Le propriétaire confirme si C-6 est clos ou reporté. |

### B.3 Constats non bloquants

| ID | Classification | Constat | Recommandation |
|---|---|---|---|
| N-1 | NON BLOQUANT | Secrets : **aucun** secret trouvé (arbre de la branche et historique complet `fe5247c…888031b` de 61 commits ; 14 motifs : clés AWS/Google/Stripe/Slack, jetons GitHub, clés privées, JWT, `sk-`, DSN Sentry, URL avec identifiants, affectations `password/secret/token`). Seules 2 correspondances, toutes deux de fausses alertes : des valeurs factices `mock-access` dans `scripts/mock-backend.mjs`. Seul `.env.example` existe (valeurs vides) ; `.env*` est ignoré par Git aux deux niveaux. | — |
| N-2 | NON BLOQUANT | Variables Vercel (noms seulement, valeurs non déchiffrées) : `hcompany` → `VITE_API_URL` (chiffrée, production). `hcompany-next-preview` → `API_ORIGIN` (en clair, production + preview, URL publique du backend Render : ce n'est pas un secret). Aucun DSN Sentry configuré, donc Sentry Next inactif. Cohérent avec `.env.example`. | — |
| N-3 | NON BLOQUANT | En-têtes de sécurité identiques à ceux du Vite (`nosniff`, `DENY`, HSTS, Referrer, Permissions, COOP), constatés en HTTP. `poweredByHeader: false`. **Pas de Content-Security-Policy**, ni côté Vite ni côté Next (parité). | CSP à prévoir avant la production des deux frontends. |
| N-4 | NON BLOQUANT | Proxy et rewrites : `/api/v1/*` et `/uploads/*` relayés seulement si `API_ORIGIN` est valide (regex). Sans variable : 404 (constaté). Sur `hcompany-next-preview`, `API_ORIGIN` pointe vers le backend réel : le domaine de preview relaie donc vers le backend de production (déploiements protégés par Vercel SSO). Route `src/app/api/geo/route.js` : renvoie seulement le pays issu de l'en-tête Vercel. | Point à surveiller au raccordement de l'API (P-1). |
| N-5 | NON BLOQUANT | Cookies : le serveur n'en crée aucun (constaté). Côté client, cookies de préférence `hc_lang`/`hc_theme` en `SameSite=Lax`, `Secure` en HTTPS, effacés si l'utilisateur choisit « essentiels ». Le proxy ne lit ni session ni jeton. Pages restreintes en `no-store` (constaté sur `/fr/admin`). | — |
| N-6 | NON BLOQUANT | Données personnelles : aucune trouvée dans le code ni dans les données (seuls `contact@h-company.com` et des adresses d'exemple). Les relevés `docs/m3/data` contiennent `127.0.0.1` et des chemins de bac à sable `/home/claude`. **Les 36 captures PNG (5,2 Mo) n'ont pas été inspectées visuellement.** | Revue visuelle rapide des captures avant fusion si le dépôt reste **public** (constaté : `visibility: public`). |
| N-7 | NON BLOQUANT | Dépendances `next-app` : 0 vulnérabilité (`npm audit` et `--omit=dev`). Versions exactes épinglées : `next` 16.4.6, `react`/`react-dom` 19.3.1, `@sentry/nextjs` 11.21.0 (tout `@sentry/*` en 11.21.0). Lockfile v3 cohérent avec `package.json` ; les 384 `resolved` pointent vers `registry.npmjs.org`. Mêmes versions et même résultat (0/0) que `HCOMPANY_NEXTJS_DEPENDENCY_AUDIT.md`. Seule différence : 190 tests aujourd'hui contre 29 à l'époque (croissance attendue). `npm ls` signale deux paquets optionnels « extraneous » (`@emnapi/runtime`, `@img/sharp-wasm32`), présents dans le lockfile. Mises à jour disponibles, non appliquées : `next` 16.5.0, `@sentry/nextjs` 11.23.0, etc. | Revue des mises à jour dans une mission dédiée. `npm audit signatures` n'a pas pu s'exécuter (téléchargement refusé dans le bac à sable). |
| N-8 | NON BLOQUANT | CI : `push` limité à `m2-a-transversal`. **Après la fusion, aucun push sur `main` ne lancera la CI** (seules les PR vers `main` la lancent, et seulement si elles touchent `next-app/**` ou le workflow). Les actions sont épinglées par tag (`@v6`), pas par SHA. Pas d'étape `npm audit`, lint ni analyse de secrets. Bons points : `permissions: contents: read`, `persist-credentials: false`, `npm ci`, aucun secret utilisé, concurrence, délai maximal 20 min. | Après la fusion : ajouter `main` au déclencheur `push`, ajouter `src/**` aux chemins (voir N-9), et ajouter `npm audit --omit=dev`. Modification du workflow : approbation requise. |
| N-9 | NON BLOQUANT | Couplage port ↔ Vite : `tests/port-divergences.test.js` compare `next-app/src/port` à `../src`. Toute modification future du Vite sur `main` fera échouer la CI Next au prochain changement de `next-app/` (déjà arrivé avec le chatbot, corrigé par `888031b`). Une PR purement Vite ne lance pas la CI Next. | Ajouter `src/**` aux chemins de la CI, ou instaurer une règle de synchronisation. Concerne aussi la PR #26 ouverte (Vite, `src/lib/api.js`) : sans effet sur le garde-fou, car `lib/api.js` est déjà déclaré « Remplacé en entier ». |
| N-10 | NON BLOQUANT | Versions de Node différentes : CI 22, Vercel `26.x` (les deux projets), `Dockerfile` 20. Pas de champ `engines` ni de `.nvmrc`. | Fixer une version de référence. |
| N-11 | NON BLOQUANT | Volume : +295 578 lignes, dont `docs/m3/data` (5,6 Mo) et `docs/m3/screenshots` (5,2 Mo). Le dépôt est public. | Décider s'il faut conserver les données brutes C-08 dans `main`. |
| N-12 | NON BLOQUANT | PR empilées : #32 (→ `main`), #33, #34 et #35 sont ouvertes en Draft. Leurs têtes sont **toutes des ancêtres** de `888031b` (constaté) : la fusion de #36 intègre tout leur contenu. #35 (base `nextjs-m3-ux-ui`, tête `969f7ab`) : ouverte, Draft, aucune revue, `mergeable: clean`. Elle ne conditionne pas #36. | Après la fusion, fermer ces PR comme remplacées (décision du propriétaire). |
| N-13 | NON BLOQUANT | `main` n'est pas protégée (aucune règle de branche). L'auto-merge est désactivé. Les permissions Actions au niveau du dépôt ne sont pas lisibles (accès refusé par le proxy de la session). | Envisager une protection minimale de `main` (CI requise). |
| N-14 | NON BLOQUANT | Documentation : `M3_P2_M2A_CLOTURE.md` §5 indique « sans PR / Aucune PR créée ». C'était exact à sa rédaction (18:59 UTC), mais la PR #36 a été créée à 19:32 UTC. | Mise à jour documentaire éventuelle. |
| N-15 | NON BLOQUANT | Fichier de test Vite `src/i18n/chatbotEngine.test.js` : la branche porte l'ancienne version, `main` la nouvelle. La branche n'ayant pas touché ce fichier, **la fusion conserve la version de `main`** (constaté par `merge-tree`). Aucune régression. | — |

---

## C. Vérifications effectuées

### C.1 État GitHub (API REST)
- `GET pulls/36` : `state open`, `draft true`, `mergeable true`, `mergeable_state clean`, `rebaseable true`, `head 888031b…`, `base main @ fe5247c…`, 61 commits, 905 fichiers.
- `GET pulls/36/reviews` = `[]` ; `pulls/36/comments` = 0 ; `pulls/36/ccr/review_threads` = `[]` ; `issues/36/comments` : 1 (bot Vercel).
- Même contrôle sur #35 : 0 revue, 0 commentaire de revue, 0 fil de revue.
- `GET actions/runs/47706553554` : `event push`, `head_sha 888031b…`, `success`, toutes les étapes réussies. `GET actions/runs/47706560371` : `event pull_request`, `head_sha 888031b…`, PR #36, `success`.
- `GET commits/888031b/check-runs` : 2 × « Test & build (next-app) » `success`, plus « Vercel Preview Comments » `success`. Statuts : `Vercel – hcompany` en `success` (« Deployment has completed », Preview) ; `Vercel – hcompany-next-preview` en `success` avec la description « Canceled by Ignored Build Step ».
- `GET pulls?state=open` : #36, #35, #34, #33, #32 (Draft) et #26 (non Draft, Vite).
- `GET branches/main/protection` : 404 « Branch not protected ».

### C.2 Git (clone complet, lecture seule)
- `git rev-parse origin/m2-a-transversal` = `888031b…` ; `merge-base` = `c0b78cc`. `main` a 3 commits absents de la branche (`3a736f4`, `5a8febb`, `fe5247c`).
- `git diff --name-status origin/main...origin/m2-a-transversal -- . ':!next-app'` : `.github/workflows/nextjs-ci.yml` et les 3 fichiers chatbot.
- `git rev-parse origin/main:<f>` comparé à `origin/m2-a-transversal:<f>` pour les 3 fichiers chatbot : blobs **identiques**.
- `git merge-tree --write-tree origin/main origin/m2-a-transversal` → arbre `b57602e`, sans conflit. Différences avec `main` hors `next-app/` : seulement l'ajout du workflow. `next-app/` fusionné = `next-app/` de la branche.
- `diff` entre Vite et port pour les 3 fichiers chatbot : seules différences, `"use client";` et `import { Link } from "@/port/router.jsx"`. Ces deux différences sont mécaniques et tolérées par le registre.
- `git merge-base --is-ancestor` : `nextjs-m1-foundation`, `nextjs-m2-routes-layouts`, `nextjs-m3-ux-ui` et `m3-p2-m1-foundations` sont des ancêtres de la branche.

### C.3 Next.js (`next-app/`, Node 22.23.5, npm 10.9.9)
- `npm ci` : 272 paquets, OK. `npm audit` : 0. `npm audit --omit=dev` : 0 (390 dépendances dont 147 de production).
- `npm ls`, `npm outdated`, contrôle Python de cohérence lockfile ↔ `package.json` : cohérent.
- `npm test` : 12 fichiers, **190/190**. `NEXT_TELEMETRY_DISABLED=1 npm run build` : exit 0.
- `next start` (sans `API_ORIGIN`) puis 35 requêtes HTTP. Résultats :
  - `/infos` → 307 vers `/en/infos` (avec `Accept-Language: en`). `/admin` et `/compte` → 307.
  - `/fr/infos`, `/fr/compte`, `/fr/admin`, `/fr/dashboard` et `/fr/formations/12` → 200.
  - Routes D-03 sous préfixe (`/fr/demande-partenariat`, `/en/connexion-qr`, `/fr/scanner`, `/fr/verifier`, `/fr/mot-de-passe-oublie`, `/fr/nouveau-mot-de-passe?token=x`) → **404**. Les mêmes sans préfixe → 200, sans redirection.
  - `/fr/app/money`, `/fr/services/inconnu`, `/fr/partenaires/h-learning`, `/FR/infos`, `/fr/formations/abc`, `/fr/formations/-1`, `/fr` et `/en` → 404.
  - `/oauth-callback` et `/qr/ABC` → 200 sans redirection. `/api/v1/health` et `/uploads/x.png` → 404 (aucun relais sans `API_ORIGIN`).
  - `/`, `/m1-check` et `/m2-check` → 200. `/m2-check/crash` → 500.
- En-têtes relevés sur `/fr/infos` et `/fr/admin`. Balise `robots` relevée dans le HTML. Texte visible sans JS mesuré sur 7 pages.
- Lecture : `next.config.mjs`, `src/proxy.js`, `src/lib/migrated-routes.js` (19 routes, matcher de 20 motifs, listes fermées), `src/app/api/geo/route.js`, `tests/port-divergences.test.js` et `PORT_DIVERGENCES.md`.

### C.4 Vite (copies extraites par `git archive`, hors dépôt)
- `npm ci` à la racine de `main`. `npx vitest run` : `main` → 28 fichiers, 145/145 ; arbre fusionné → exit 1, 10 fichiers et 18 tests en échec, tous sous `next-app/tests/`.
- `npx vite build` : exit 0 sur les deux arbres. Comparaison SHA-256 des `dist/` : JS identique au nom d'empreinte près. CSS principal 157 102 → 162 141 octets (+68 sélecteurs, 0 retiré).

### C.5 Vercel (API, lecture seule, aucune valeur déchiffrée)
- `get_project` des deux projets : framework, `nodeVersion 26.x`, domaines (`hcompany-global.vercel.app` ; `hcompany-next-preview.vercel.app`), `ssoProtection` `all_except_custom_domains`, aucune protection par mot de passe.
- `list_deployments target=production` : 10 déploiements de production de `hcompany`, tous issus de `main`, et 1 de `hcompany-next-preview` (`nextjs-m1-foundation`). Historique de `hcompany-next-preview` : `READY` jusqu'au 4 déc., puis `CANCELED` sur toutes les branches. Branche `main` : 0 déploiement.
- `filter_project_envs` : noms et cibles seulement.
- **Non vérifiable par l'API disponible** : Root Directory (vu seulement dans les métadonnées du bot Vercel : `null` pour `hcompany`, `next-app` pour `hcompany-next-preview`), Build/Install/Output Command, texte de l'Ignored Build Step, Production Branch, activation des déploiements Git automatiques. **Aucun de ces paramètres n'est présenté ici comme vérifié.**

### C.6 Secrets
- Recherche par motifs (script Python, 14 motifs) sur `git log -p fe5247c..888031b` (≈ 9,8 Mo de diff), chaque valeur masquée dans la sortie. Liste des fichiers ajoutés dans l'historique filtrée sur `.env`, `.pem`, `.key`, `id_rsa`, `credentials`, `.npmrc`, `.vercel`. Recherche d'adresses e-mail, de numéros de téléphone, d'adresses IP et de chemins personnels dans `next-app/`.
- Pas d'outil dédié (gitleaks, trufflehog) disponible dans la session : la détection repose sur des motifs, sans analyse d'entropie.

### C.7 Limites de l'audit
1. Paramètres du tableau de bord Vercel listés en C.5 : non lus.
2. Permissions GitHub Actions au niveau du dépôt : non lues (403 du proxy).
3. Captures PNG non inspectées visuellement.
4. Pas de test navigateur réel (hydratation, navigation, sans JS) : repris des rapports T7. Seul le HTML serveur a été contrôlé.
5. Pas de nouvelle mesure de performance (conformément à la décision du propriétaire).
6. Tuiles OSM et licences d'images : non vérifiées par cet audit.
7. Recherche de secrets par motifs, donc non exhaustive.

---

## D. Décision recommandée

**2. READY WITH CONDITIONS**

Le socle Next.js est techniquement intégrable : CI verte sur `888031b`, tests et build rejoués, 0 vulnérabilité, aucun secret, aucune modification du code Vite par la fusion, et routes exclues non exposées. La fusion n'est cependant possible qu'une fois ces conditions remplies :

| Condition | Contenu | Qui |
|---|---|---|
| M-1 | Décider explicitement : accepter le déploiement de production du Vite (`hcompany`) déclenché par la fusion, ou le neutraliser auparavant dans Vercel. | Propriétaire (tableau de bord) |
| M-2 | Rendre le CSS Vite identique à `main` (exclusion de `next-app/` dans Tailwind), ou accepter le delta par écrit. | Propriétaire (approbation d'une modification Vite) |
| M-3 | Rétablir `npm test` du Vite (exclusion de `next-app/**`), ou accepter la régression par écrit. | Propriétaire (approbation d'une modification Vite) |
| M-4 | Relever, pour `hcompany-next-preview`, la Production Branch et l'Ignored Build Step. Confirmer qu'un push sur `main` n'y crée **aucun** déploiement de production, ou l'accepter. | Propriétaire (tableau de bord) |

**Fusion dans `main` ≠ mise en production.**
- Fusion : intègre le code Next.js dans `main`. Avec M-1 à M-4 traitées, elle ne change pas ce que les visiteurs du Vite voient.
- Mise en production du Next.js : **non prête**. Les constats P-1 à P-10 (et P-11 à confirmer) doivent être levés, et le propriétaire doit valider séparément les API, les sessions, les contenus, les licences, l'accessibilité et la performance. Les réserves C-08 acceptées restent des réserves et ne deviennent pas des blocages de fusion.

---

## E. Plan de clôture (non exécuté, par priorité)

1. **Propriétaire, tableau de bord Vercel** : relever les paramètres des deux projets (M-4), puis choisir le mode de déploiement de `hcompany` à la fusion (M-1).
2. **Mission courte, sur approbation** : isoler `next-app/` du Vite (`@source not` Tailwind, `exclude` Vitest, et éventuellement `.dockerignore`). Vérifier ensuite que le `dist/` Vite est identique à celui de `main` et que la racine est à nouveau en 145/145 (M-2, M-3).
3. Revue visuelle des 36 captures (N-6) et décision sur la conservation des données brutes dans un dépôt public (N-11).
4. Relancer la CI sur la tête finale, puis retirer le Draft et fusionner : décisions du propriétaire.
5. Après la fusion : fermer #32 à #35 comme remplacées (N-12) ; adapter la CI (`push` sur `main`, chemins `src/**`, `npm audit`) (N-8, N-9) ; protéger `main` (N-13) ; fixer la version de Node (N-10).
6. Avant toute production Next : P-1 (API/sessions), P-2/P-3 (routes techniques, accueil, D-02), P-4 (SSR/SEO, `noindex`), P-5 (EN), P-6 (a11y), P-7 (images), P-8 (OSM), P-9 (D-08), P-11 (C-6), CSP (N-3), puis validation performance en conditions réelles (P-10).

*Rapport produit en lecture seule. Ce fichier n'est pas commité ; son ajout au dépôt requiert l'approbation du propriétaire.*
