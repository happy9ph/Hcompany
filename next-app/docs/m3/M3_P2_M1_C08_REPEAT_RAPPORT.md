# M3-P2 / M1 — Répétition indépendante de C-08 : rapport final

Date : 5 décembre 2026. Autorisation : poursuite de M1, limitée à (1) la répétition indépendante de C-08, (2) la mise à jour documentaire, (3) ce bilan.
Statut de clôture : **`M1_CORRECTIVE_C08_REPEAT_COMPLETED — AWAITING_OWNER_VALIDATION`**. **M1 reste officiellement NON VALIDÉE** jusqu'à décision explicite du propriétaire.

## 1. Résultat en bref

- **La répétition n'a pas reproduit le résultat 0/18 de la première campagne.** Code corrigé : **3 dépassements sur 18 points** (A : 1/12 ; B : 2/6). M1 d'origine, mesuré dans la même campagne : 6/18. Seuils inchangés (débit ≥ 90 %, p95 ≤ 125 %), protocole identique.
- **Au sens strict de C-08, le critère n'est donc pas respecté de façon reproductible** : une campagne sur deux est propre, l'autre ne l'est pas.
- **Ce qui est stable d'une campagne à l'autre** : le code corrigé consomme **11 à 13 % de CPU en moins par requête que M1 d'origine** sur les pages pilotes (§4), et ses dépassements sont moins nombreux (0 et 3 contre 7 et 6) ; sur les routes P3/neutres (non concernées par la correction), M1 et le code corrigé se comportent pareillement.
- **Le bruit de mesure est du même ordre que l'écart recherché** : dispersion du débit entre instances d'un même build de 11 à 13 % en moyenne, jusqu'à 36 %.
- Tests fonctionnels et de casse rejoués sur un build neuf : tous verts (§6).
- Aucun merge, déploiement, changement backend ni démarrage de M2. Aucun seuil modifié.

## 2. Protocole (identique à la première campagne)

- **Builds frais** : 12 builds neufs depuis `git archive` (REF-S `3a5bffc`, M1 d'origine `244d904`, code corrigé `3ec99b8` — mêmes sources que `7299c94`, REF-D `05ff2e0`), **3 instances indépendantes par build** (builds et processus séparés), dossiers distincts de la première campagne.
- Serveurs `next start` épinglés sur le CPU 0 ; client (`http`, keep-alive, `Accept-Encoding: gzip, deflate`) épinglé sur le CPU 1 ; 3 000 requêtes par point ; 20 et 100 connexions ; **5 tours** ; ordre des serveurs permuté à chaque tour ; **ordre de démarrage différent** de la première campagne (code corrigé en premier).
- Valeur d'une instance = médiane des 5 tours ; **valeur du build = médiane des 3 instances** ; ratio = variante / référence.
- Campagne A : 13:27–14:12 UTC, 9 serveurs, 6 pages pilotes (REF-S). Campagne B : 14:12–15:14 UTC, 9 serveurs, 3 routes P3/neutres (REF-D). 810 points, **0 erreur, 0 réponse non 200**.
- Harness `bench2.mjs` (sha256 `5c1f159b4e419365…`, identique à la première campagne). Les données brutes sont conservées : `docs/m3/data/m1-corrective-repeat/` ; celles de la première campagne ne sont pas modifiées (`docs/m3/data/m1-corrective/`).

### Empreintes des builds de la répétition

| Build | Commit | BUILD_ID | src (sha256, 16) | `.next` server+static (sha256, 16) | fichiers |
|---|---|---|---|---|---|
| REFS_a | `3a5bffc` | `lKOc1xjqhFjaKIvlQBN4R` | `b50af7b0cc5f05c9` | `2287eca4a7b3d52e` | 2854 |
| REFS_b | `3a5bffc` | `xW2vW4DFZs6TATf-LkU2u` | `b50af7b0cc5f05c9` | `f8c6a07d635533db` | 2854 |
| REFS_c | `3a5bffc` | `CcFp0FM6WZxGOGqdhbCR4` | `b50af7b0cc5f05c9` | `da8a7a9c2c92adb2` | 2854 |
| M1_a | `244d904` | `Vint7zmlc0Ka4SwjLkyLZ` | `c8bf19e447661039` | `c52506978f3765d8` | 2760 |
| M1_b | `244d904` | `q4o4b2Y65MVGqpDw4yKc0` | `c8bf19e447661039` | `090058ba0da6626c` | 2760 |
| M1_c | `244d904` | `wkrlnsWtw0CP-gH-UQOEt` | `c8bf19e447661039` | `2c133d847e0bbd76` | 2760 |
| CORR_a | `3ec99b8` | `ocajEubZlIXWr72BPC-I0` | `a600c1bd7559c31d` | `d93746fb45d03ee5` | 2864 |
| CORR_b | `3ec99b8` | `arQ5u48wosYvjYK0RtV50` | `a600c1bd7559c31d` | `f297761629ba7a0e` | 2864 |
| CORR_c | `3ec99b8` | `7bqiOLoC9KVUjwc2yyAli` | `a600c1bd7559c31d` | `e48ca4d85091db38` | 2864 |
| REFD_a | `05ff2e0` | `0ka1fy3UzNV4AZGCsEEu2` | `2e1adf57e8647477` | `c9fb5493f2e65213` | 2428 |
| REFD_b | `05ff2e0` | `BTo_J2Vrq34usQPRvwtPi` | `2e1adf57e8647477` | `dac27b262a160fd6` | 2428 |
| REFD_c | `05ff2e0` | `DgqtPznQNlE3975srNGUd` | `2e1adf57e8647477` | `6e0e0cb5ce5be19d` | 2428 |

Les sources de chaque famille sont identiques entre instances et à celles de la première campagne (`src_sha256_16` identiques). Empreintes avant, après A et après B : BUILD_ID et sources inchangés ; `.next` +0, +24 ou +37 fichiers (pages ISR écrites au runtime). Node 22.23.5, Next 16.4.6.

## 3. État des 18 points de performance

Format : débit % / p95 % de la variante par rapport à la référence ; ✗ = dépassement du seuil. « C1 » = première campagne, « C2 » = répétition.

### 3.1 Code corrigé

| Point | C1 | C2 |
|---|---|---|
| `/infos` à 20 | 96,1 / 108,4 | **88,0 / 125,4 ✗** |
| `/infos` à 100 | 92,2 / 111,8 | 101,5 / 109,3 |
| `/h/learning` à 20 | 355,9 / 33,9 | 360,2 / 37,2 |
| `/h/learning` à 100 | 238,9 / 37,0 | 242,5 / 32,6 |
| `/formations` à 20 | 126,5 / 72,0 | 117,3 / 80,7 |
| `/formations` à 100 | 103,9 / 79,3 | 106,8 / 86,5 |
| `/formations/1` à 20 | 348,1 / 37,6 | 364,9 / 34,6 |
| `/formations/1` à 100 | 269,5 / 33,6 | 268,5 / 30,5 |
| `/connexion` à 20 | 102,2 / 81,8 | 117,5 / 82,2 |
| `/connexion` à 100 | 125,5 / 81,6 | 116,0 / 86,7 |
| `/compte` à 20 | 106,3 / 86,5 | 97,4 / 119,5 |
| `/compte` à 100 | 101,1 / 103,4 | 92,6 / 100,5 |
| `/money/facture/EX-1` à 20 | 92,0 / 106,3 | 107,2 / 97,4 |
| `/money/facture/EX-1` à 100 | 90,6 / 105,3 | **83,1 / 106,9 ✗** |
| `/shopping/mes-commandes/EX-1` à 20 | 97,5 / 100,2 | 106,1 / 101,4 |
| `/shopping/mes-commandes/EX-1` à 100 | 95,9 / 105,7 | 90,7 / 114,3 |
| `/qr/EX-1` à 20 | 101,3 / 99,1 | **85,4 / 108,5 ✗** |
| `/qr/EX-1` à 100 | 94,1 / 113,6 | 98,3 / 107,5 |
| **Dépassements** | **0 / 18** | **3 / 18** |

(Les ratios de 230 à 365 % sur `/h/learning` et `/formations/1` viennent de ce que REF-S les rend à la demande ; hypothèse non vérifiée.)

### 3.2 M1 d'origine (mêmes campagnes)

- **C1 : 7/18** — `/infos` (20 et 100), `/formations` (100), `/compte` (20 et 100), `/money/facture` (100), `/shopping/mes-commandes` (100).
- **C2 : 6/18** — `/infos` (20 : 81,7 / 127,6), `/compte` (20 : 87,1 / 130,5 ; 100 : 77,6 / 104,0), `/qr` (20 : 87,6 / 115,9), `/money/facture` (100 : 89,7 / 111,5), `/shopping/mes-commandes` (100 : 88,5 / 120,9).

### 3.3 Lecture supplémentaire (hors protocole)

Médiane des **6 instances** des deux campagnes (valeur indicative, non prévue par le protocole) : code corrigé **1/18** (`/money/facture` à 100 : 89,1 %), M1 d'origine 5/18. Fichier : `synthese-2-campagnes.json`. Ce calcul n'est donné que pour situer l'ordre de grandeur ; il ne remplace pas le verdict du protocole.

## 4. Dispersion, régressions et comparaison avec les campagnes précédentes

| | C1 | C2 |
|---|---|---|
| Dispersion du débit entre instances d'un build (max−min / médiane), A | 13,4 % moy., 31,9 % max | 12,6 % moy., **35,6 % max** |
| idem, B | 6,2 % / 13,1 % | 11,0 % / 24,1 % |
| CPU/requête, pilotes : REF-S | 1,76–1,82 ms | 2,13–2,19 ms |
| idem : M1 d'origine | 1,18–1,22 | 1,36–1,41 |
| idem : code corrigé | 1,01–1,06 | 1,19–1,26 |
| CPU/requête, P3/neutres : REF-D / M1 / corrigé | 3,78–3,90 / 4,08–4,18 / 3,95–4,13 | 4,24–4,38 / 4,46–4,51 / 4,45–4,69 |
| Croisement des 9 couples d'instances, pilotes (dépassements /12), corrigé | [1,2,0,0,0,0,1,1,1] | [2,1,2,3,3,3,3,1,2] |
| idem, M1 d'origine | [5,4,2,4,5,3,6,7,5] | [3,5,4,5,5,5,4,4,4] |

- **Gain stable** : sur les pages pilotes, le code corrigé coûte en moyenne **12,9 % de CPU de moins par requête que M1 d'origine en C1 et 11,3 % en C2**, malgré une machine plus lente en C2 (+16 à +21 % de CPU par requête pour toutes les familles, dont REF-S).
- **Routes P3/neutres** : aucun gain attendu ni observé (elles ne passent pas par les dossiers de langue). M1 et le code corrigé y sont à +4 à +8 % de CPU par requête contre REF-D, dans le bruit ; leurs dépassements (`/qr`, `/money/facture`) apparaissent aussi pour M1 d'origine et ne sont pas imputables à la correction.
- **Aucune régression** de fonctionnalité ou de sécurité (§6). Aucune régression de performance du code corrigé par rapport à M1 d'origine : le nombre de dépassements est plus bas dans les deux campagnes.
- Comparaison avec la campagne précédente (variante expérimentale à 3 instances, 8 points) : 1 dépassement sur 8 ; avec la première campagne de cette mission : 0/18 ; avec la répétition : 3/18. La série 0 → 1/8 → 3/18 est cohérente avec un système dont la marge sur les seuils est de l'ordre du bruit.

## 5. Limites restantes

1. **Bruit** : dispersion jusqu'à 36 % entre instances d'un même build ; la médiane de 3 instances ne le neutralise pas. Un écart réel de 5 à 8 % ne peut pas être séparé du bruit avec ce protocole.
2. **Environnement** : une seule machine virtuelle à 2 cœurs, `next start` autohébergé, pas d'hébergeur réel ni de CDN ; la machine était plus lente pendant C2.
3. **Reproductibilité du verdict** : C1 et C2 donnent des verdicts opposés pour le même code. Les deux campagnes sont régulières sur le plan technique (0 erreur, builds tracés).
4. **Routes P3/neutres** : leurs dépassements viennent d'un écart de CPU de quelques pourcents contre REF-D que la correction n'adresse pas ; hypothèses (layouts racine supplémentaires, arbre de routes plus grand) non testées.
5. État disque en B : les dossiers M1 et corrigé avaient servi en A (ISR écrit) alors que REF-D était neuf ; l'échauffement égalise les routes mesurées.
6. Non exécutés : ESLint (pas de configuration), hébergeur réel, navigateurs autres que Chromium.

## 6. Tests fonctionnels et de casse (rejoués sur un build neuf du commit `3ec99b8`, sans `API_ORIGIN`)

| Test | Résultat |
|---|---|
| Vitest | 154/154, 11 fichiers |
| `verify-m1` | 286 OK, 0 échec |
| `verify-m1-casse` | 25 OK, 0 échec ; 272 URL invalides (`/FR`, `/Fr`, `/fR`, `/EN`, `/En`, `/eN`, langues inconnues × ids invalides, ids valides en casse non minuscule) : 404 `no-store`, **0 fichier créé sous `.next`** |
| `verify-routes` | 1 959 OK |
| `verify-m1-browser` | 61 OK |
| `verify-hydration` | 570 chargements, 0 erreur de console ou d'hydratation |
| `verify-lang` | 78 OK |
| `verify-previews` | 56 OK |
| `verify-private-routes` | 47 routes, 0 écart vs Phase 1, 0 requête non-GET |

Sorties : `docs/m3/data/m1-corrective-repeat/func/`. Le test différentiel de 825 URL et `verify-proxy` (34 OK) restent ceux de la mission corrective (même code) ; ils n'ont pas été rejoués.

## 7. Recommandation motivée sur la clôture de M1

**Je recommande de ne pas clore M1 comme validée sur le seul critère C-08, et de ne pas la déclarer validée tant que vous n'avez pas statué.**

- **Pour** : la correction est fonctionnellement saine (tous les tests verts, défaut de casse fermé, plus aucun rewrite) et améliore nettement la performance de façon stable (−11 à −13 % de CPU par requête, moins de dépassements dans les deux campagnes).
- **Contre** : au sens strict de C-08, le critère n'est pas satisfait de façon reproductible : 3/18 dépassements en C2, dont un point à 0,4 point du seuil de p95 mais deux autres avec un débit de 83–88 % ; les routes P3/neutres sont hors de portée de cette correction.
- **Options pour votre décision** (je n'en applique aucune) :
  1. **Accepter M1 avec réserve de performance documentée** : la correction supprime les causes identifiées, les dépassements restants sont du même ordre que le bruit de mesure et existent aussi sur des routes non concernées ; seuils inchangés, écart reconnu.
  2. **Exiger une preuve plus robuste** avant clôture : protocole à plus d'instances (par exemple ≥ 5 par build) pour séparer un écart de quelques pourcents du bruit, sans toucher aux seuils ; ou mesure sur la preview de l'hébergeur visé.
  3. **Autoriser une mission d'optimisation ciblée** sur les routes P3/neutres et `/infos` (layouts racine, arbre de routes), avec les mêmes seuils.
- Mon avis : l'option 2, car elle seule peut transformer une mesure ambiguë en décision. Les options 1 et 3 restent défendables ; le choix vous appartient.

## 8. Commandes exécutées (principales)

`git archive <commit> next-app | tar -x` puis `npx next build` (×12 + 1) ; `startcamp2.sh A|B` (9 serveurs `next start` sous `taskset -c 0`) ; `runcamp2.sh A|B` (`bench2.mjs` sous `taskset -c 1`, 5 tours, 20 et 100 connexions, 3 000 requêtes) ; `fp22.sh avant|apresA|apresB` ; `an62.mjs A|B` ; `npx vitest run` ; `node scripts/verify-*.mjs` ; `pkill -f next-server` après chaque phase. Scripts conservés dans `docs/m3/data/m1-corrective-repeat/`.

## 9. État Git / PR

Voir la livraison finale : un seul commit documentaire est ajouté par cette mission (ce rapport, la mise à jour du rapport principal, l'addendum du rapport correctif et les données). Aucun fichier de code modifié ; branche `m3-p2-m1-foundations` ; PR #35 Draft, non fusionnée ; PR #34 inchangée ; serveurs arrêtés.
