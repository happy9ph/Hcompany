# M3-P2 / M1 — Campagne finale renforcée de C-08 (5 instances) : rapport final

Date : 5 décembre 2026. Autorisation : « Dernière campagne renforcée C-08 / M1 ».
Statut de clôture : **`M1_FINAL_C08_VALIDATION_COMPLETED — AWAITING_OWNER_DECISION`**.
**Ce statut ne signifie pas que M1 est validée.** M1 reste officiellement NON VALIDÉE jusqu'à décision explicite du propriétaire.

## 1. Résultat en bref

- **Au sens strict de C-08, le critère n'est pas respecté** : avec 5 instances indépendantes par build, le code corrigé présente **2 dépassements sur 18 points** (médiane des 5 instances). M1 d'origine, mesuré dans la même campagne : 6 sur 18. Seuils inchangés (débit ≥ 90 %, p95 ≤ 125 %). Aucun résultat n'a été écarté.
- Les trois campagnes du code corrigé donnent **0, 3 puis 2 dépassements** ; M1 d'origine **7, 6, 6**. L'amélioration par rapport à M1 est constante ; le passage complet de C-08 ne l'est pas.
- **Deux points sont en cause de façon récurrente** (mêmes points, mêmes ordres de grandeur dans les trois campagnes) : `/infos` à 20 connexions (débit 96,1 %, 88,0 %, 88,0 %) et `/money/facture/EX-1` à 100 connexions (90,6 %, 83,1 %, 89,5 %). Le troisième dépassement de C2 (`/qr` à 20 connexions) ne s'est pas répété en C3. L'écart restant sur ces deux points est de l'ordre de 10 à 12 % de débit : **ce n'est plus seulement du bruit**, c'est un écart faible mais persistant.
- Aucune erreur ni réponse non 200 n'a été observée. Tests fonctionnels et de casse : voir le rapport de la mission corrective et la répétition ; ils n'ont pas été rejoués ici (aucun code modifié, commit `99f7152` = mêmes sources que `7299c94`).
- Aucun merge, déploiement, changement backend, démarrage de M2 ni modification de seuil ou de code.

## 2. Protocole et environnement

- **Builds frais** : 20 builds neufs depuis `git archive <commit>` suivi de `next build`, **5 instances indépendantes par build** (builds et processus séparés) : REF-S `3a5bffc`, M1 d'origine `244d904`, code corrigé `99f7152`, REF-D `05ff2e0`. Dossiers distincts de C1 et C2.
- **Mêmes 18 points** : 6 pages pilotes × 2 niveaux de connexions contre REF-S (`/infos`, `/h/learning`, `/formations`, `/formations/1`, `/connexion`, `/compte`) et 3 routes P3/neutres × 2 contre REF-D (`/money/facture/EX-1`, `/shopping/mes-commandes/EX-1`, `/qr/EX-1`) ; 20 et 100 connexions ; 3 000 requêtes par point ; **5 tours** ; ordre des serveurs permuté à chaque tour ; ordre de démarrage différent des campagnes précédentes (M1 en premier).
- **Méthode de calcul identique** : valeur d'une instance = médiane des 5 tours ; valeur du build = **médiane des 5 instances** ; ratio = variante / référence ; seuils : débit ≥ 90 %, p95 ≤ 125 %. Harness `bench2.mjs` (sha256 `5c1f159b4e419365…`, identique à C1 et C2).
- **Environnement** : machine virtuelle Linux 6.18, **2 vCPU**, 8 Go de RAM ; Node 22.23.5, Next 16.4.6 (Turbopack) ; serveurs `next start` **épinglés sur le CPU 0** (15 serveurs démarrés simultanément, un seul actif à la fois dans le harness), générateur de charge (client `http`, keep-alive, `Accept-Encoding: gzip, deflate`) **épinglé sur le CPU 1**. Charge CPU du serveur mesuré : 98,9 % en moyenne (minimum 80,1 %) en A, 98,4 % (minimum 95,6 %) en B ; charge du client : 6,2 % en moyenne (maximum 12,8 %) en A, 4,4 % (maximum 6,0 %) en B. Pas d'hébergeur réel, pas de CDN.
- Campagne A : 17:07–18:13 UTC (900 points). Campagne B : 18:13–19:38 UTC (450 points). 0 erreur, 0 réponse non 200.
- Données brutes conservées : `docs/m3/data/m1-final-c08/` (`camp3-A.json`, `camp3-B.json`, analyses, empreintes avant/après, listes de serveurs avec pids, journaux, scripts). Les données de C1 (`docs/m3/data/m1-corrective/`) et C2 (`docs/m3/data/m1-corrective-repeat/`) ne sont pas modifiées.

### Empreintes des 20 builds

| Build | Commit | BUILD_ID | src (sha256, 16) | `.next` server+static (sha256, 16) | fichiers |
|---|---|---|---|---|---|
| REFS_a | `3a5bffc` | `ujVDlcFMiaUeDJt3WOrDn` | `b50af7b0cc5f05c9` | `e849b3bf3cafdac7` | 2854 |
| REFS_b | `3a5bffc` | `o_PII5eXF4sA7HI2LfJd-` | `b50af7b0cc5f05c9` | `5147bff2dbfbd39f` | 2854 |
| REFS_c | `3a5bffc` | `VX_HrbRuODWLzf6-qe3gE` | `b50af7b0cc5f05c9` | `33346c157ba06d8e` | 2854 |
| REFS_d | `3a5bffc` | `sIlU6ffwVl2PV1AhjdTbr` | `b50af7b0cc5f05c9` | `139fe70cd70a9e49` | 2854 |
| REFS_e | `3a5bffc` | `Aw63qqDAv6dqpcw8a30p3` | `b50af7b0cc5f05c9` | `cf45c29afaac6a52` | 2854 |
| M1_a | `244d904` | `idWZG8qC2uJ6lDGCjNti_` | `c8bf19e447661039` | `299f01818de3833f` | 2760 |
| M1_b | `244d904` | `bNFXV0Ir4etbMQHoHPbk1` | `c8bf19e447661039` | `ce9bfda944f52097` | 2760 |
| M1_c | `244d904` | `YTHyl5nDErd3du_1J26kU` | `c8bf19e447661039` | `b439ba5536d2c9dc` | 2760 |
| M1_d | `244d904` | `us7VnjtgleWX_vSuORibK` | `c8bf19e447661039` | `a5bf21eb8d988237` | 2760 |
| M1_e | `244d904` | `e8zqoL3rWwNmf4o7Sjmhu` | `c8bf19e447661039` | `fdf4b092a1196fe0` | 2760 |
| CORR_a | `99f7152` | `fPIM6UYV4OuaaRNWDfswr` | `a600c1bd7559c31d` | `15105cd139f23f36` | 2864 |
| CORR_b | `99f7152` | `ccQgAj0F7MCJ1oNMDQrhC` | `a600c1bd7559c31d` | `99455cc8b7daf5fb` | 2864 |
| CORR_c | `99f7152` | `mkitf-bUmDshxu8q7Nw15` | `a600c1bd7559c31d` | `a7b339ab95a09195` | 2864 |
| CORR_d | `99f7152` | `0bUiWwzvqTg98bgHnD-kU` | `a600c1bd7559c31d` | `8851c1592915fad5` | 2864 |
| CORR_e | `99f7152` | `sCJwM0jHW56bKujWrYz5J` | `a600c1bd7559c31d` | `63b109eb0d312738` | 2864 |
| REFD_a | `05ff2e0` | `7u5GrBGLo0bL3atyWBq-8` | `2e1adf57e8647477` | `c44a8da1554450b2` | 2428 |
| REFD_b | `05ff2e0` | `PV-c0saMteZU47f-LY59U` | `2e1adf57e8647477` | `78313e0910328df3` | 2428 |
| REFD_c | `05ff2e0` | `3KNoBdZFpJxVUlFahFK8-` | `2e1adf57e8647477` | `1ca4afad311ab904` | 2428 |
| REFD_d | `05ff2e0` | `QuNCNPnmAwjdFPGQFJGmK` | `2e1adf57e8647477` | `2671c2bf16b91822` | 2428 |
| REFD_e | `05ff2e0` | `K0WKqVhQGFJPyvM35BH0r` | `2e1adf57e8647477` | `0787b89bb109f5e1` | 2428 |

Les sources sont **identiques entre les 5 instances de chaque famille et à celles de C1 et C2** (`b50af7b0cc5f05c9`, `c8bf19e447661039`, `a600c1bd7559c31d`, `2e1adf57e8647477`). Empreintes avant, après A, après B : BUILD_ID et sources inchangés ; `.next` +0, +24, +30 ou +37 fichiers (pages ISR écrites au runtime). Les `.next` diffèrent d'une instance à l'autre (identifiants de build, noms de chunks) : normal.

## 3. Résultats des 18 points (médiane des instances ; débit % / p95 % ; ✗ = dépassement)

### Code corrigé

| Point | C1 (3 inst.) | C2 (3 inst.) | **C3 (5 inst.)** |
|---|---|---|---|
| `/infos` à 20 | 96.1 / 108.4 | 88.0 / 125.4 ✗ | **88.0 / 120.0 ✗** |
| `/h/learning` à 20 | 355.9 / 33.9 | 360.2 / 37.2 | **322.0 / 37.0** |
| `/formations` à 20 | 126.5 / 72.0 | 117.3 / 80.7 | **120.9 / 75.8** |
| `/formations/1` à 20 | 348.1 / 37.6 | 364.9 / 34.6 | **365.4 / 38.2** |
| `/connexion` à 20 | 102.2 / 81.8 | 117.5 / 82.2 | **128.0 / 82.3** |
| `/compte` à 20 | 106.3 / 86.5 | 97.4 / 119.5 | **95.6 / 108.3** |
| `/infos` à 100 | 92.2 / 111.8 | 101.5 / 109.3 | **100.7 / 98.1** |
| `/h/learning` à 100 | 238.9 / 37.0 | 242.5 / 32.6 | **238.5 / 32.6** |
| `/formations` à 100 | 103.9 / 79.3 | 106.8 / 86.5 | **109.3 / 97.7** |
| `/formations/1` à 100 | 269.5 / 33.6 | 268.5 / 30.5 | **247.6 / 37.0** |
| `/connexion` à 100 | 125.5 / 81.6 | 116.0 / 86.7 | **108.4 / 94.2** |
| `/compte` à 100 | 101.1 / 103.4 | 92.6 / 100.5 | **106.5 / 91.6** |
| `/money/facture/EX-1` à 20 | 92.0 / 106.3 | 107.2 / 97.4 | **98.8 / 108.8** |
| `/shopping/mes-commandes/EX-1` à 20 | 97.5 / 100.2 | 106.1 / 101.4 | **96.7 / 101.2** |
| `/qr/EX-1` à 20 | 101.3 / 99.1 | 85.4 / 108.5 ✗ | **97.3 / 94.0** |
| `/money/facture/EX-1` à 100 | 90.6 / 105.3 | 83.1 / 106.9 ✗ | **89.5 / 104.0 ✗** |
| `/shopping/mes-commandes/EX-1` à 100 | 95.9 / 105.7 | 90.7 / 114.3 | **93.6 / 100.6** |
| `/qr/EX-1` à 100 | 94.1 / 113.6 | 98.3 / 107.5 | **94.8 / 102.8** |
| **Dépassements** | **0 / 18** | **3 / 18** | **2 / 18** |

### M1 d'origine

| Point | C1 (3 inst.) | C2 (3 inst.) | **C3 (5 inst.)** |
|---|---|---|---|
| `/infos` à 20 | 80.1 / 114.4 ✗ | 81.7 / 127.6 ✗ | **79.3 / 127.0 ✗** |
| `/h/learning` à 20 | 318.6 / 32.5 | 342.0 / 37.8 | **352.1 / 37.1** |
| `/formations` à 20 | 111.4 / 83.9 | 104.7 / 87.7 | **96.3 / 84.6** |
| `/formations/1` à 20 | 295.7 / 37.3 | 345.4 / 37.7 | **341.1 / 34.8** |
| `/connexion` à 20 | 102.8 / 90.8 | 110.1 / 87.1 | **104.0 / 88.3** |
| `/compte` à 20 | 86.8 / 103.5 ✗ | 87.1 / 130.5 ✗ | **82.5 / 122.8 ✗** |
| `/infos` à 100 | 73.4 / 118.4 ✗ | 91.0 / 123.9 | **83.8 / 107.1 ✗** |
| `/h/learning` à 100 | 238.6 / 35.6 | 223.8 / 39.4 | **241.6 / 35.1** |
| `/formations` à 100 | 85.5 / 96.5 ✗ | 90.4 / 91.3 | **98.1 / 105.3** |
| `/formations/1` à 100 | 228.3 / 36.4 | 235.5 / 34.9 | **232.5 / 36.6** |
| `/connexion` à 100 | 90.8 / 95.8 | 101.4 / 88.9 | **92.3 / 110.2** |
| `/compte` à 100 | 75.8 / 107.5 ✗ | 77.6 / 104.0 ✗ | **88.7 / 108.5 ✗** |
| `/money/facture/EX-1` à 20 | 93.4 / 93.5 | 98.3 / 98.0 | **92.9 / 115.0** |
| `/shopping/mes-commandes/EX-1` à 20 | 93.9 / 103.0 | 106.4 / 96.6 | **88.9 / 103.2 ✗** |
| `/qr/EX-1` à 20 | 94.4 / 110.3 | 87.6 / 115.9 ✗ | **97.4 / 97.9** |
| `/money/facture/EX-1` à 100 | 88.4 / 106.6 ✗ | 89.7 / 111.5 ✗ | **85.7 / 104.2 ✗** |
| `/shopping/mes-commandes/EX-1` à 100 | 87.2 / 118.9 ✗ | 88.5 / 120.9 ✗ | **90.0 / 106.9** |
| `/qr/EX-1` à 100 | 94.2 / 110.2 | 97.8 / 104.9 | **91.0 / 104.0** |
| **Dépassements** | **7 / 18** | **6 / 18** | **6 / 18** |

(Ratios de 230 à 365 % sur `/h/learning` et `/formations/1` : REF-S rend ces pages à la demande ; hypothèse non vérifiée.)

### Nombre de dépassements

| | C1 | C2 | **C3 (5 inst.)** |
|---|---|---|---|
| Code corrigé | 0 / 18 | 3 / 18 | **2 / 18** |
| M1 d'origine | 7 / 18 | 6 / 18 | **6 / 18** |

Dépassements du code corrigé en C3 : `/infos` à 20 connexions (débit 88,0 %, p95 120,0 %) et `/money/facture/EX-1` à 100 connexions (débit 89,5 %, p95 104,0 %). Les deux sont des dépassements de débit, pas de p95.

## 4. Résultats individuels, dispersion et stabilité

### 4.1 Résultats de chacune des 5 instances (C3)

Chaque instance est comparée à la médiane des 5 instances de la référence. Nombre de dépassements par instance, sur 18 points : **code corrigé [1, 4, 2, 2, 4]** (instances a à e), **M1 d'origine [3, 7, 7, 7, 6]**. Aucune instance du code corrigé ne dépasse 4 points ; quatre des cinq instances de M1 en dépassent 6.

#### Code corrigé — débit % / p95 % de chaque instance contre la médiane des 5 instances de référence

| Point | a | b | c | d | e |
|---|---|---|---|---|---|
| `/infos` à 20 | 100 / 117 | 88 / 102 ✗ | 100 / 120 | 85 / 128 ✗ | 87 / 143 ✗ |
| `/h/learning` à 20 | 394 / 37 | 322 / 37 | 377 / 32 | 313 / 43 | 302 / 44 |
| `/formations` à 20 | 121 / 76 | 122 / 75 | 113 / 84 | 123 / 71 | 110 / 84 |
| `/formations/1` à 20 | 334 / 39 | 394 / 35 | 357 / 38 | 365 / 38 | 379 / 40 |
| `/connexion` à 20 | 108 / 97 | 135 / 78 | 142 / 82 | 123 / 87 | 128 / 75 |
| `/compte` à 20 | 95 / 108 | 116 / 104 | 96 / 112 | 95 / 104 | 101 / 126 ✗ |
| `/infos` à 100 | 105 / 94 | 74 / 114 ✗ | 96 / 97 | 102 / 98 | 101 / 104 |
| `/h/learning` à 100 | 227 / 42 | 238 / 33 | 304 / 31 | 230 / 53 | 269 / 31 |
| `/formations` à 100 | 120 / 97 | 92 / 110 | 102 / 104 | 120 / 76 | 109 / 98 |
| `/formations/1` à 100 | 267 / 34 | 248 / 41 | 209 / 37 | 224 / 40 | 280 / 30 |
| `/connexion` à 100 | 132 / 80 | 108 / 87 | 111 / 99 | 108 / 94 | 106 / 96 |
| `/compte` à 100 | 114 / 92 | 111 / 86 | 106 / 92 | 100 / 100 | 103 / 92 |
| `/money/facture/EX-1` à 20 | 101 / 104 | 107 / 95 | 95 / 112 | 99 / 109 | 90 / 114 ✗ |
| `/shopping/mes-commandes/EX-1` à 20 | 102 / 92 | 104 / 87 | 94 / 101 | 88 / 107 ✗ | 97 / 102 |
| `/qr/EX-1` à 20 | 102 / 94 | 88 / 110 ✗ | 97 / 94 | 96 / 94 | 107 / 89 |
| `/money/facture/EX-1` à 100 | 99 / 104 | 86 / 104 ✗ | 86 / 104 ✗ | 100 / 93 | 90 / 108 ✗ |
| `/shopping/mes-commandes/EX-1` à 100 | 86 / 112 ✗ | 92 / 110 | 96 / 95 | 96 / 93 | 94 / 101 |
| `/qr/EX-1` à 100 | 94 / 115 | 101 / 96 | 87 / 112 ✗ | 95 / 103 | 104 / 98 |
| **Dépassements /18** | **1** | **4** | **2** | **2** | **4** |

#### M1 d'origine — débit % / p95 % de chaque instance contre la médiane des 5 instances de référence

| Point | a | b | c | d | e |
|---|---|---|---|---|---|
| `/infos` à 20 | 97 / 119 | 79 / 138 ✗ | 76 / 127 ✗ | 87 / 119 ✗ | 79 / 130 ✗ |
| `/h/learning` à 20 | 352 / 37 | 391 / 39 | 353 / 35 | 331 / 37 | 317 / 44 |
| `/formations` à 20 | 102 / 85 | 96 / 78 | 85 / 88 ✗ | 96 / 87 | 113 / 75 |
| `/formations/1` à 20 | 318 / 40 | 356 / 35 | 321 / 34 | 341 / 38 | 410 / 34 |
| `/connexion` à 20 | 102 / 87 | 94 / 107 | 104 / 88 | 111 / 88 | 118 / 89 |
| `/compte` à 20 | 91 / 118 | 87 / 119 ✗ | 81 / 127 ✗ | 79 / 126 ✗ | 82 / 123 ✗ |
| `/infos` à 100 | 85 / 107 ✗ | 84 / 124 ✗ | 96 / 90 | 78 / 120 ✗ | 82 / 98 ✗ |
| `/h/learning` à 100 | 252 / 33 | 252 / 35 | 242 / 35 | 230 / 34 | 211 / 38 |
| `/formations` à 100 | 100 / 105 | 98 / 102 | 89 / 117 ✗ | 98 / 112 | 114 / 101 |
| `/formations/1` à 100 | 275 / 31 | 204 / 38 | 208 / 40 | 242 / 35 | 232 / 37 |
| `/connexion` à 100 | 79 / 131 ✗ | 92 / 110 | 102 / 96 | 92 / 108 | 94 / 113 |
| `/compte` à 100 | 94 / 107 | 90 / 106 ✗ | 89 / 108 ✗ | 86 / 127 ✗ | 76 / 125 ✗ |
| `/money/facture/EX-1` à 20 | 93 / 115 | 95 / 97 | 100 / 97 | 89 / 117 ✗ | 91 / 123 |
| `/shopping/mes-commandes/EX-1` à 20 | 84 / 111 ✗ | 89 / 96 ✗ | 91 / 103 | 96 / 103 | 88 / 110 ✗ |
| `/qr/EX-1` à 20 | 97 / 98 | 100 / 87 | 94 / 110 | 91 / 102 | 100 / 95 |
| `/money/facture/EX-1` à 100 | 91 / 96 | 79 / 112 ✗ | 86 / 104 ✗ | 85 / 108 ✗ | 92 / 85 |
| `/shopping/mes-commandes/EX-1` à 100 | 91 / 96 | 88 / 111 ✗ | 90 / 101 | 94 / 107 | 81 / 116 ✗ |
| `/qr/EX-1` à 100 | 91 / 104 | 91 / 98 | 90 / 113 ✗ | 88 / 110 ✗ | 104 / 98 |
| **Dépassements /18** | **3** | **7** | **7** | **7** | **6** |

### 4.2 Croisement des 25 couples (instance variante × instance référence), dépassements par couple

- Pilotes (sur 12), code corrigé : [0,1,1,0,0,2,1,1,3,3,1,1,1,2,1,2,2,1,1,1,2,2,1,1,2] — médiane 1, maximum 3.
- Pilotes, M1 d'origine : [4,2,2,3,2,3,3,4,5,4,3,5,3,6,4,4,2,4,6,4,4,3,4,5,4] — médiane 4, maximum 6.
- P3/neutres (sur 6), code corrigé : [2,1,1,1,1,1,1,1,2,1,2,1,2,2,1,1,1,0,1,1,1,0,1,2,2] ; M1 d'origine : [3,2,1,1,1,4,1,2,3,3,3,1,3,3,2,3,1,2,4,2,3,1,1,2,2].
- Aucun des 25 couples du code corrigé n'est à zéro dépassement sur les deux phases cumulées.

### 4.3 Dispersion entre instances d'un même build (max−min / médiane, moyenne et maximum sur les points)

| Famille | Débit, moy. / max | p95, moy. / max |
|---|---|---|
| REF-S (A) | 21,0 % / 31,8 % | 22,5 % / 35,1 % |
| M1 d'origine (A) | 23,4 % / 30,3 % | 19,8 % / 32,1 % |
| Code corrigé (A) | 23,0 % / 32,5 % | 27,7 % / **68,8 %** |
| REF-D (B) | 12,3 % / 18,6 % | 19,7 % / 26,2 % |
| M1 d'origine (B) | 13,9 % / 17,6 % | 19,7 % / 25,2 % |
| Code corrigé (B) | 16,7 % / 20,1 % | 18,6 % / 22,7 % |

La dispersion est plus forte que dans C1 et C2 en A (≈ 21–23 % contre 13 %) ; elle est du même ordre pour la référence et pour les variantes, donc elle tient à l'environnement et non à une famille. La médiane de 5 instances réduit l'effet d'une instance isolée, sans le supprimer.

### 4.4 CPU par requête (moyenne des tours, par instance, ms)

| | REF | M1 d'origine | Code corrigé |
|---|---|---|---|
| Pilotes (A) | REF-S 1,91–1,95 | 1,19–1,26 | 1,11–1,15 |
| P3/neutres (B) | REF-D 3,50–3,66 | 3,73–3,79 | 3,61–3,82 |

Pages pilotes (médianes des instances 1,226 et 1,123 ms) : le code corrigé consomme **environ 8 % de CPU de moins que M1 d'origine** en C3 (12,9 % en C1, 11,3 % en C2) : gain constant en signe, plus faible ici. P3/neutres : écart de −2,7 % contre M1 et de +3,2 % contre REF-D, dans le bruit ; aucun gain n'est attendu car ces routes ne passent pas par les dossiers de langue.

## 5. Comparaison avec les deux campagnes précédentes

| | C1 | C2 | C3 |
|---|---|---|---|
| Instances par build | 3 | 3 | **5** |
| Code corrigé : dépassements (médiane) | 0 / 18 | 3 / 18 | **2 / 18** |
| M1 d'origine : dépassements | 7 / 18 | 6 / 18 | 6 / 18 |
| Points en dépassement du code corrigé | aucun | `/infos` (20), `/qr` (20), `/money/facture` (100) | `/infos` (20), `/money/facture` (100) |
| CPU/requête pilotes : corrigé vs M1 | −12,9 % | −11,3 % | ≈ −8 % |
| Dispersion du débit entre instances, pilotes (moy.) | ≈ 13 % | ≈ 13 % | 21–23 % |

- **Constant** : le code corrigé fait mieux que M1 d'origine (moins de dépassements et moins de CPU par requête) dans les trois campagnes.
- **Récurrent** : `/infos` à 20 connexions (88,0 % dans C2 et C3) et `/money/facture` à 100 connexions (< 91 % dans les trois). Cette récurrence indique un écart réel de l'ordre de 10 % sur ces deux points, sous le seuil de 90 %.
- **Non répété** : `/qr` à 20 connexions (C2 seulement) et le 0/18 de C1 : ils étaient des effets du bruit (instances plus ou moins favorables).
- `/money/facture` est une route P3 : M1 d'origine y est à 85,7 % en C3, le code corrigé à 89,5 %. La correction n'est pas ce qui la fait passer sous le seuil.

## 6. Limites techniques restantes

1. Le critère C-08 n'est pas satisfait par le code corrigé : 2 points sous le seuil de débit (88,0 % et 89,5 %), de manière récurrente.
2. Mesure sur une seule machine virtuelle à 2 vCPU, `next start` autohébergé : pas de CDN, pas d'hébergeur réel ; compression gzip faite à chaque requête.
3. Dispersion élevée entre instances (jusqu'à 32,5 % en débit, 68,8 % en p95 sur un point du code corrigé) : même avec 5 instances, un écart de quelques pourcents reste difficile à séparer du bruit.
4. Les routes P3/neutres (`/money/facture`) sont hors de portée de la correction ; les causes de leur léger surcoût (layouts racine, arbre de routes plus grand) n'ont pas été testées.
5. L'état disque des dossiers n'est pas strictement identique entre A et B pour M1 et le code corrigé (réutilisés) ; l'échauffement égalise les routes.
6. Aucun test fonctionnel n'a été rejoué dans cette mission (aucun code modifié) ; ESLint, hébergeur réel et navigateurs autres que Chromium restent non couverts.

## 7. Recommandation finale sur la clôture de M1

**Je ne recommande pas de déclarer C-08 satisfait, et je ne déclare pas M1 validée.** Les résultats restent ambigus au sens où la correction est saine et nettement meilleure que M1 d'origine, mais deux points restent durablement sous le seuil de débit (88 % et 89,5 %).

Éléments pour votre décision :
- **Pour une clôture avec réserve** : le code corrigé réduit les dépassements de moitié ou plus dans chaque campagne, aucune instance n'excède 4 dépassements sur 18 ; les deux points restants sont à 0,5 et 2 points de débit de leur seuil en C3 (89,5 % et 88,0 %) et leur p95 est dans la limite ; l'un d'eux est une route P3 non concernée par la correction.
- **Contre** : la récurrence des deux mêmes points sur plusieurs campagnes indique un écart réel ; le critère est un seuil strict que vous avez fixé.

Options (aucune n'est appliquée) :
1. **Dérogation explicite et documentée** pour ces deux points (par exemple débit minimal constaté 83–91 %), avec M1 acceptée « avec réserve de performance » ; les seuils C-08 restent inchangés pour la suite.
2. **Mission d'optimisation ciblée** sur `/fr|en/infos` (20 connexions) et sur les routes P3/neutres, avec les mêmes seuils et le même protocole à 5 instances.
3. **Validation sur l'environnement visé** (preview de l'hébergeur) : seule mesure qui répond à la question de fond (le seuil est relatif à une référence autohébergée).

Mon avis : l'option 1 si l'objectif est de ne pas retarder la suite du projet, parce que l'écart est faible, documenté et reproductible ; l'option 3 avant toute mise en production. Le choix vous appartient.

## 8. Commandes exécutées (principales)

`git archive <commit> next-app | tar -x` puis `npx next build` (×20) ; `fp3.sh avant|apresA|apresB` ; `startcamp3.sh A|B` (15 serveurs `next start` sous `taskset -c 0`) ; `runcamp3.sh A|B` (`bench2.mjs` sous `taskset -c 1`, 5 tours, 20 et 100 connexions, 3 000 requêtes) ; `an63.mjs A|B` ; `an64.mjs` (synthèse C1/C2/C3, par instance) ; `pkill -f next-server` après chaque phase. Scripts conservés dans `docs/m3/data/m1-final-c08/`.

## 9. Arrêt et état

Serveurs expérimentaux : tous arrêtés. Aucun code modifié depuis `7299c94`. Commits, fichiers et état Git/PR : voir la livraison finale. **Statut : `M1_FINAL_C08_VALIDATION_COMPLETED — AWAITING_OWNER_DECISION`. M1 reste NON VALIDÉE.**

## 10. Décision du propriétaire (postérieure au rapport, 5 déc. 2026, 21:55 Lusaka)

M1 : **ACCEPTED WITH PERFORMANCE RESERVATION — OWNER APPROVED.** C-08 n'est pas considéré comme pleinement satisfait ; seuils inchangés ; la réserve (`/fr|en/infos` à 20 connexions : 88,0 % ; `/money/facture/EX-1` à 100 connexions : 89,5 %) reste documentée et sera prise en compte lors des validations de performance ultérieures. Le corps du rapport ci-dessus n'est pas modifié.

