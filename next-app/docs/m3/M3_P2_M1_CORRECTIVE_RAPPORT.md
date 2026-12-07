# M3-P2 / M1 — Rapport de la mission corrective (Mstat_px + défaut de casse)

Date : 5 décembre 2026. Autorisation : « AUTORISATION FORMELLE — M1 CORRECTIVE MISSION ».
Branche `m3-p2-m1-foundations`, base `6ba428b`, commit de code `7299c94`. PR #35 : Draft, non fusionnée. Aucun merge, déploiement, travail backend, M2 ni modification de données historiques.

## 0. Verdict en bref

- **C-08 : respecté au protocole imposé** (≥ 3 instances indépendantes par build, 5 tours, médiane des instances, seuils inchangés : débit ≥ 90 %, p95 ≤ 125 %). Code corrigé : **0 dépassement sur 18 points** (12 pages pilotes, 6 routes P3/neutres). M1 d'origine, mesuré dans la même campagne : 7 dépassements sur 18.
- **Les marges sont faibles et le résultat est sensible au bruit** (§5.3). Une campagne précédente, avec la même architecture et un autre jeu d'instances, avait donné 1 dépassement sur 8. Je recommande une répétition indépendante avant de clore B-1.
- **Défaut de casse corrigé** : `/FR`, `/Fr`, `/EN`, `/eN` donnent un 404 sans cache et ne créent aucun fichier (272 URL invalides testées, 0 fichier créé). Le test détecte le défaut sur M1 d'origine (2 échecs) et passe sur le code corrigé.
- Aucun test supprimé ni ignoré. Tests non exécutables : §3.2.
- **Aucune condition obligatoire n'a échoué.** Le passage de B-1 de « NON VALIDÉ » à « validé » est une décision du propriétaire ; je ne la prends pas ici.

## 1. Rapport d'implémentation

| Demande | Réalisation |
|---|---|
| Remplacer `[lang]` par `fr/` et `en/` | `src/app/[lang]` renommé en `src/app/fr` ; `src/app/en` en est le jumeau. La langue est une constante du dossier (`const lang = "fr"` / `"en"`), plus de lecture de `params`. Les URL publiques `/fr/…` et `/en/…` sont inchangées. |
| Layouts et adaptateur | Layouts racine, `(home)` et `(port)` de chaque langue sans `params` ni `generateStaticParams` ni `notFound()`. `src/port/router.jsx` : l'adaptateur lit la langue dans `usePathname()` (`/^\/(fr|en)(?=\/|$)/`) au lieu du paramètre `lang`. |
| Contrôle des ids invalides vers le proxy | `src/proxy.js` : 7ᵉ motif de matcher (`/:lang(fr|en)/formations/:id(<non-valide>)`). Si `isInvalidFormationPath(pathname)`, le proxy réécrit vers `/__id-formation-invalide` (route inexistante : 404 sans rendu ni cache). Les ids valides n'atteignent pas le proxy. Motif et fonction pures dans `src/lib/migrated-routes.js`. |
| Supprimer les rewrites E-b | `next.config.mjs` : `INVALID_FORMATION_ID_REWRITES` supprimé ; `rewrites()` ne renvoie plus que `/api/v1` et `/uploads` (si `API_ORIGIN` valide). |
| Défaut de casse | Les dossiers sont statiques : `/FR/…`, `/Fr/…` ne correspondent à aucun dossier → 404 natif (`no-store`), aucune entrée ISR. La fonction du proxy est insensible à la casse pour `/FR/formations/abc` (que le matcher de Next, lui, capte). Langues inconnues : 404 inchangé. |

Modifications limitées à `src/proxy.js` et `next.config.mjs` pour la partie levée de la condition E-b n°4 ; rien d'autre n'a été touché dans ces deux fichiers.

## 2. Fichiers modifiés (commit `7299c94`, 32 fichiers)

- Config / proxy / registre : `next.config.mjs`, `src/proxy.js`, `src/lib/migrated-routes.js`, `src/port/router.jsx`, `src/app/global-not-found.jsx` (commentaire).
- Routes : suppression de `src/app/[lang]/**` (6 `page.jsx`/layouts + `layout.jsx`, `formations/[id]`, `h/[slug]`) ; ajout de `src/app/fr/**` et `src/app/en/**` (9 fichiers chacun, les pilotes restent des ré-exports d'une ligne des pages `(legacy)`).
- Tests : `tests/m1-foundations.test.js`, `tests/lang.test.js` (portés sur le nouveau contrat) ; nouveau `scripts/verify-m1-casse.mjs`.
- Ce commit documentaire ajoute `docs/m3/M3_P2_M1_CORRECTIVE_RAPPORT.md` et `docs/m3/data/m1-corrective/` (données brutes, scripts et empreintes). Aucune donnée historique modifiée.

## 3. Résultats des tests

### 3.1 Exécutés (tous sur le code corrigé, sans `API_ORIGIN` sauf `verify-proxy`)

| Test | Résultat |
|---|---|
| Vitest (contrat, routes, langue, adaptateur, config, garde-fous) | **154/154**, 11 fichiers |
| `verify-m1` (HTTP, 6 familles, ISR, cache disque, jetons) | **286 OK, 0 échec** |
| `verify-m1-casse` (nouveau : casse, langues inconnues, ids invalides, disque, ISR) | **25 OK, 0 échec** ; 272 URL invalides : 404, `no-store`, 0 fichier créé. Sur M1 d'origine : 23 OK, **2 échecs** (404 `s-maxage=3600` ; +126 fichiers) |
| `verify-routes` (95 routes du manifeste) | 1 959 vérifications OK |
| `verify-m1-browser` (navigateur Chromium, bascule de langue, liens) | 61 OK |
| `verify-hydration` (95 routes × FR/EN × 3) | 570 chargements, 0 erreur de console ou d'hydratation |
| `verify-lang` (cohérence de langue au premier affichage) | 78 OK |
| `verify-previews` | 56 OK |
| `verify-private-routes` (47 routes privées sans session) | 0 écart de destination finale vs Phase 1 ; 0 requête non-GET |
| `verify-proxy` (relais `/api/v1`, `/uploads`, build avec `API_ORIGIN`) | 34 OK |
| Test différentiel M1 d'origine ↔ code corrigé, 825 URL historiques (routes du manifeste sous 5 préfixes, 38 segments historiques `/<seg>/formations/<id>`, cas limites d'ids) | statuts identiques (130×200, 5×307, 688×404, 2×500 identiques) ; **6 écarts, tous des variantes de casse** (`/FR|Fr|EN/formations/1|12`) où M1 mettait un 404 en cache |
| Même test, jeu de 395 URL par défaut | 7 écarts, tous `/FR/formations/<id valide>` (idem) |

Tests de contrat portés (aucun supprimé) : égalité matcher/registre (7 entrées), existence des pages sous `fr` ET `en` sans page hors registre, absence de `[lang]`, égalité des deux dossiers de langue (garde contre la dérive), complément exact du motif d'id, aucun rewrite de formation dans `next.config.mjs`, réécriture du proxy pour toutes les casses, non-interception des routes historiques, langue constante dans chaque layout, aucune création de cookie.

### 3.2 Non exécutés ou limités (raisons)

- **ESLint** : le projet n'a pas de configuration ESLint ; non exécuté.
- **Hébergement réel (Vercel/CDN)** : aucun déploiement autorisé. Le comportement du proxy et de la compression a été mesuré sur `next start` autohébergé uniquement.
- **Navigateurs** : Chromium seulement (pas de Firefox/WebKit).
- Le test de caractérisation d'ISR et de cache disque couvre les ids valides 1/12/12345/99999 ; la projection de croissance du cache (≈ 29 Ko par entrée, pire cas ≈ 5,8 Go) est un calcul de `verify-m1`, pas une mesure de remplissage.

## 4. Empreintes des builds

Tous les builds de la campagne sont **neufs**, depuis `git archive <commit>` ; Node 22.23.5, Next 16.4.6 (Turbopack), `NEXT_TELEMETRY_DISABLED=1`, sans `API_ORIGIN`.

| Build | Commit | BUILD_ID | src (sha256, 16) | `.next` server+static (sha256, 16) | fichiers |
|---|---|---|---|---|---|
| REFS_a | `3a5bffc` | `2A5_0A4O1pd-xA6sTR2eX` | `b50af7b0cc5f05c9` | `3cbe468483b4177b` | 2854 |
| REFS_b | `3a5bffc` | `SDBYiVp4FichYaHNtkME4` | `b50af7b0cc5f05c9` | `869a9c41fc454fa7` | 2854 |
| REFS_c | `3a5bffc` | `nFcNvDBbEy8L99pdkO1Td` | `b50af7b0cc5f05c9` | `faa0476f9cda2c5e` | 2854 |
| M1_a | `244d904` | `Z6agJEcdYYXmggITxKUWh` | `c8bf19e447661039` | `d58b3ce9f8030df0` | 2760 |
| M1_b | `244d904` | `7zh9Q92uGubD3r7yxQRHP` | `c8bf19e447661039` | `9d5f1311fbacf1fe` | 2760 |
| M1_c | `244d904` | `Th3-3nG7MJ8qaVecYydPh` | `c8bf19e447661039` | `40847aa19831d452` | 2760 |
| CORR_a | `7299c94` | `caeAeO8VKkxscgWbWl21Z` | `a600c1bd7559c31d` | `e298d9275b7a399c` | 2864 |
| CORR_b | `7299c94` | `YaKlcHFn2W8znXWRHCh1b` | `a600c1bd7559c31d` | `d82cc634154451db` | 2864 |
| CORR_c | `7299c94` | `aEaz8-mkTQ80uwu8eZzWa` | `a600c1bd7559c31d` | `ac6cd92c0e751bbc` | 2864 |
| REFD_a | `05ff2e0` | `xPwnyx_gCoGUcXR2fxcHH` | `2e1adf57e8647477` | `7d5b16b2fc9ed78f` | 2428 |
| REFD_b | `05ff2e0` | `T89TO2YMRqfvlJ6arDCb2` | `2e1adf57e8647477` | `980e567362eb5d0f` | 2428 |
| REFD_c | `05ff2e0` | `kxCOiarS0GAchY0P_ETE0` | `2e1adf57e8647477` | `303502aa37beb0e3` | 2428 |

Les sources de REFS, M1 et REFD sont identiques à celles de B-1 (mêmes empreintes). Les `.next` diffèrent d'une instance à l'autre (identifiants de build, noms de chunks) : normal, les sources sont identiques. Empreintes avant, après A et après B : BUILD_ID et sources inchangés ; `.next` +0, +24 ou +37 fichiers (pages ISR écrites au runtime). Fichiers : `docs/m3/data/m1-corrective/fp-*.jsonl`. Un build de plus (`CORR_api`, avec `API_ORIGIN`) a servi uniquement à `verify-proxy`.

## 5. Rapport de performance comparatif

### 5.1 Protocole
- Serveurs `next start` épinglés sur le CPU 0, générateur de charge (client `http`, keep-alive, `Accept-Encoding: gzip, deflate`) épinglé sur le CPU 1 ; 3 000 requêtes par point, 20 et 100 connexions, **5 tours**, ordre des serveurs permuté à chaque tour, échauffement identique pour tous ; référence et variantes dans la **même campagne** et le même ordre de passage.
- **3 instances indépendantes par build** (builds séparés, processus séparés). Valeur d'une instance = médiane des 5 tours ; **valeur du build = médiane des 3 instances** ; ratio = variante / référence. Seuils : débit ≥ 90 %, p95 ≤ 125 %. Inchangés.
- Campagne A (11:41–12:19 UTC) : 9 serveurs (REF-S ×3, M1 ×3, corrigé ×3), 6 pages pilotes (`/infos`, `/h/learning`, `/formations`, `/formations/1`, `/connexion`, `/compte` ; `/fr/…` pour M1 et corrigé). 540 points.
- Campagne B (12:19–13:15 UTC) : REF-D ×3, M1 ×3, corrigé ×3 ; routes P3/neutres (`/money/facture/EX-1`, `/shopping/mes-commandes/EX-1`, `/qr/EX-1`). 270 points.
- 810 points, **0 erreur, 0 réponse non 200**. Données brutes : `camp-A.json`, `camp-B.json` ; harness `bench2.mjs` (sha256 `5c1f159b4e419365…`), analyse `an6.mjs`.
- Ces résultats ne sont pas comparables aux campagnes précédentes (autres builds, autres instances, autre jeu de pages).

### 5.2 Résultats C-08 (médiane des 3 instances)

Pages pilotes contre REF-S :

| Page | Connexions | M1 d'origine : débit / p95 | Code corrigé : débit / p95 |
|---|---|---|---|
| `/infos` | 20 | 80,1 % ✗ / 114,4 % | 96,1 % / 108,4 % |
| `/infos` | 100 | 73,4 % ✗ / 118,4 % | 92,2 % / 111,8 % |
| `/formations` | 20 | 111,4 % / 83,9 % | 126,5 % / 72,0 % |
| `/formations` | 100 | 85,5 % ✗ / 96,5 % | 103,9 % / 79,3 % |
| `/connexion` | 20 | 102,8 % / 90,8 % | 102,2 % / 81,8 % |
| `/connexion` | 100 | 90,8 % / 95,8 % | 125,5 % / 81,6 % |
| `/compte` | 20 | 86,8 % ✗ / 103,5 % | 106,3 % / 86,5 % |
| `/compte` | 100 | 75,8 % ✗ / 107,5 % | 101,1 % / 103,4 % |
| `/h/learning` | 20 / 100 | 318,6 % / 238,6 % (p95 32,5 / 35,6 %) | 355,9 % / 238,9 % (p95 33,9 / 37,0 %) |
| `/formations/1` | 20 / 100 | 295,7 % / 228,3 % (p95 37,3 / 36,4 %) | 348,1 % / 269,5 % (p95 37,6 / 33,6 %) |
| **Dépassements** | | **5 / 12** | **0 / 12** |

Routes P3/neutres contre REF-D :

| Route | Connexions | M1 d'origine | Code corrigé |
|---|---|---|---|
| `/money/facture/EX-1` | 20 / 100 | 93,4 % / 88,4 % ✗ (p95 93,5 / 106,6 %) | 92,0 % / 90,6 % (p95 106,3 / 105,3 %) |
| `/shopping/mes-commandes/EX-1` | 20 / 100 | 93,9 % / 87,2 % ✗ (p95 103,0 / 118,9 %) | 97,5 % / 95,9 % (p95 100,2 / 105,7 %) |
| `/qr/EX-1` | 20 / 100 | 94,4 % / 94,2 % (p95 110,3 / 110,2 %) | 101,3 % / 94,1 % (p95 99,1 / 113,6 %) |
| **Dépassements** | | **2 / 6** | **0 / 6** |

CPU par requête (moyenne des tours, par instance) : REF-S 1,82/1,77/1,76 ms ; M1 1,18/1,19/1,22 ; corrigé 1,04/1,01/1,06 (moyenne sur 6 pages, dont des pages que REF-S rend à la demande : ratios > 100 % sur `/h/learning` et `/formations/1`, hypothèse non vérifiée). P3/neutres : REF-D 3,78–3,90 ms ; M1 4,08–4,18 ; corrigé 3,95–4,13.

### 5.3 Fiabilité du résultat
- Dispersion entre instances d'un même build (max−min / médiane du débit) : **13,4 % en moyenne, 31,9 % au maximum** (campagne A) ; 6,2 % / 13,1 % (B).
- Croisement des 9 couples (instance variante × instance référence), nombre de dépassements : pages pilotes (sur 12) corrigé **[1, 2, 0, 0, 0, 0, 1, 1, 1]**, M1 d'origine [5, 4, 2, 4, 5, 3, 6, 7, 5] ; P3/neutres (sur 6) corrigé [1, 0, 1, 1, 0, 1, 1, 0, 2], M1 [2, 1, 3, 3, 1, 2, 2, 0, 1]. Le code corrigé passe à la médiane mais certains couples isolés dépassent 1 ou 2 points : **un verdict à une seule instance par build peut basculer**, d'où le protocole à 3 instances.
- Marges minimales du code corrigé : débit 90,6 % (`/money/facture` à 100), 92,0 % (même route à 20), 92,2 % (`/infos` à 100) ; p95 jusqu'à 113,6 % (`/qr` à 100).
- La campagne antérieure à 3 instances (variante expérimentale, mêmes sources de principe) avait relevé 1 dépassement sur 8 (`/connexion` à 100 : 84,1 % / p95 119,8 %) ; ici le même point mesure 125,5 % : ordre de grandeur du bruit.
- Limites : un seul environnement (machine virtuelle à 2 cœurs), `next start` autohébergé (pas d'hébergeur réel), dossiers M1 et corrigé déjà utilisés par la campagne A avant la campagne B (ISR écrit au disque), REF-D neuf : la phase d'échauffement égalise les routes mesurées, mais l'état disque initial n'était pas strictement identique en B.

## 6. Analyse des risques et des régressions

| Risque | Constat / parade |
|---|---|
| Dérive entre `fr/` et `en/` | Dossiers jumeaux (9 fichiers chacun) ; test d'égalité au nom de langue près. Ajouter une langue = ajouter un dossier + `LANGS`. |
| Adaptateur de navigation lisant le chemin | Testé : Vitest (`m1-router`), navigateur (61 OK), langue (78 OK), hydratation (570 chargements sans erreur). |
| Dépendance du matcher du proxy à une regex avec anticipation négative et à la casse de Next | Vérifié sur Next 16.4.6 uniquement ; le test de complément exact et `verify-m1-casse` couvrent les 11 formes d'ids invalides × casses. À rejouer à chaque montée de version. |
| Condition E-b n°4 | Levée pour cette mission seulement (`src/proxy.js`, `next.config.mjs`). Toute modification ultérieure de ces fichiers redemande une autorisation. |
| Conditions E-b n°1–3 | (1) tests de non-collision conservés et étendus (`isInvalidFormationPath` ne touche aucune route du manifeste ; 825 URL comparées) ; (2) portée de la règle : `/fr|en/formations/<id invalide>` uniquement ; (3) formes `/<segment>/formations/<x>` vérifiées sur 38 segments historiques : identiques. |
| `/xx/formations/5` (langue inconnue) | Plus de rewrite : aucun dossier → 404 natif `no-store`, identique à M1 sur statut ; sans entrée ISR. |
| Comportement des URL `/FR/…` valides | 404 (comme avant en statut) mais désormais sans cache ni fichier ; aucune redirection de casse n'est ajoutée (non demandée). |
| Poids de la page | Réduit par rapport à M1 d'origine (voir rapport A1–A4) ; non remesuré ici. |
| Navigateurs/hébergeur | Voir §3.2 ; à confirmer sur la preview Vercel avant tout déploiement (non autorisé ici). |
| Régressions constatées | Aucune : 154 tests, plus de 2 400 vérifications HTTP/navigateur, 825 URL comparées. Les seuls écarts de comportement par rapport à M1 d'origine sont les 6 variantes de casse (corrigées). |

## 7. Verdict C-08

- **Protocole imposé respecté, seuils inchangés : 0 dépassement sur 18 points pour le code corrigé** (0/12 pages pilotes, 0/6 P3/neutres), M1 d'origine 7/18 dans la même campagne.
- Réserves de fiabilité (§5.3) : marge minimale de 0,6 point sur le débit, bruit entre instances de 13 % en moyenne. Je recommande une répétition indépendante (nouvelle série de builds) avant la clôture de B-1.
- Règle finale : aucune condition obligatoire n'a échoué ; la décision de lever « NON VALIDÉ » appartient au propriétaire.

## 8. État final

- Branche `m3-p2-m1-foundations` : commit de code `7299c94`, plus un commit documentaire (ce rapport et les données), poussés sur `origin`. PR #35 : Draft, non fusionnée, description inchangée. PR #34 : inchangée. Le rapport principal `docs/m3/M3_P2_M1_RAPPORT.md` n'est pas modifié (il décrit encore `[lang]` : mise à jour documentaire à autoriser).
- Serveurs expérimentaux : tous arrêtés (0 processus `next-server`).
- Données brutes et scripts : `docs/m3/data/m1-corrective/` (campagnes A/B, analyses, empreintes, serveurs, journaux de vérification, scripts de build/lancement/analyse, liste d'URL historiques).
- Prochaine étape : nouvelle autorisation écrite requise avant toute fusion, tout déploiement ou toute mission suivante.

## Addendum (répétition indépendante, 5 déc. 2026)

La répétition de C-08 recommandée au §7 a été faite (`M3_P2_M1_C08_REPEAT_RAPPORT.md`) : builds et instances neufs, même protocole, mêmes seuils. Résultat : **3 dépassements sur 18** pour le code corrigé (contre 0/18 ici), 6/18 pour M1 d'origine. Le verdict « 0 dépassement » du §7 ci-dessus n'a donc **pas été reproduit** ; il reste exact pour cette campagne, mais ne suffit pas à établir C-08. M1 reste NON VALIDÉE jusqu'à décision du propriétaire. Le contenu de ce rapport n'est pas réécrit.
