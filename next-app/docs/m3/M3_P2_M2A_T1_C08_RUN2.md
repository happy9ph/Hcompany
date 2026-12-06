# M2-A / T1 : seconde campagne C-08 indépendante (confirmation)

Date : 6 décembre 2026. Branche `m2-a-transversal`, sans PR. PR #35 non touchée. Aucun merge, aucun déploiement.
Complète le rapport de contrôle `M3_P2_M2A_T1_CHECKPOINT.md` (campagne 1, ci-dessous « C1 ») sans le modifier.
**T2 à T7 ne démarrent pas sans autorisation écrite du propriétaire.**

## 1. Pourquoi une seconde campagne

C1 a été menée sur une VM à 2 vCPU. Cette seconde campagne (« C2 ») a été lancée de zéro, sur une autre machine (4 CPU), avec les mêmes scripts (`data/m2a-t1/c08/`, seuls les chemins de travail changent), les mêmes commits et 20 builds neufs. Deux campagnes indépendantes permettent de séparer ce qui se répète de ce qui relève du bruit.

## 2. Synthèse des deux campagnes

| Constat | C1 (2 vCPU) | C2 (4 CPU) | Lecture |
|---|---|---|---|
| Phase A, dépassements BASE / T1 | 3/12 et 3/12 | 2/12 et 3/12 | Non conforme dans les deux campagnes |
| Phase B, dépassements BASE / T1 | 0/6 et 0/6 | 0/6 et 0/6 | Conforme dans les deux campagnes |
| `/infos` à 20, réserve M1 | ✗ BASE 66,4 %, T1 84,6 % | ✗ BASE 72,1 %, T1 95,1 % (p95 126,0 %) | **Réserve confirmée**, déjà présente dans la base |
| `/infos` à 100 | ✗ BASE et T1 | ✗ BASE et T1 | **Dépassement reproduit**, déjà présent dans la base |
| `/compte` à 20 | ✗ BASE et T1 (82 %) | conforme (≈ 97 %) | Non reproduit |
| `/compte` à 100 | conforme (T1 96,2 %) | ✗ T1 seul (87,9 %) | Non reproduit (voir §4) |
| `/money/facture/EX-1` à 100, réserve M1 | T1 102,2 % | T1 95,5 % / p95 104,3 % | Dans les seuils deux fois. La réserve reste documentée |
| 8e motif : T1 contre BASE | sans tendance (91 à 127 %) | sans tendance (86 à 132 %) | **Aucun surcoût cohérent** au-dessus du bruit |
| `/interpretation` statique contre BASE | débit 280 à 415 % | débit 273 à 410 % | Gain confirmé |

Conclusion : **C-08 n'est pas pleinement satisfait pour T1, et ne l'est pas non plus pour la base.** Les seuls dépassements qui se répètent (`/infos` à 20 et à 100 connexions) existent déjà sans T1. Aucun dépassement propre à T1 ne se reproduit d'une campagne à l'autre. Les seuils restent inchangés.

## 3. Protocole C2

- Builds : REF-S `3a5bffc`, REF-D `05ff2e0`, BASE `969f7ab`, T1 `2d24542`, 5 de chaque. Tous rc=0.
- Empreintes des sources identiques entre les instances, et identiques à C1 et à la campagne M1 finale pour REF-S, REF-D et la base. Les empreintes `.next` changent après chaque phase, à cause du cache ISR écrit à l'exécution, comme en C1.
- Node v22.23.5, Next 16.4.6. Serveurs sur le CPU 0, client sur le CPU 1. 5 tours entrelacés, 3 000 requêtes par point, 20 et 100 connexions. `API_ORIGIN` absent.
- Phase A : 1 200 points, 0 erreur (23:11 à 00:46 UTC). Phase B : 450 points, 0 erreur (00:47 à 02:13 UTC).
- Tests unitaires re-exécutés sur `3646f02` : 158 réussis, 0 échec, 0 ignoré.
- Mesures locales : ce ne sont pas des performances de production.

## 4. Phase A C2 : pilotes contre REF-S

Médiane des 5 instances, en % de REF-S (débit / p95).

| Point | BASE | T1 | T1 contre BASE |
|---|---|---|---|
| `/infos` à 20 | 72,1 / 158,1 ✗ | 95,1 / 126,0 ✗ | 132,0 / 79,7 |
| `/h/learning` à 20 | 310,6 / 38,4 | 331,4 / 38,4 | 106,7 / 100,1 |
| `/formations` à 20 | 126,1 / 70,0 | 125,1 / 70,1 | 99,2 / 100,2 |
| `/formations/1` à 20 | 320,2 / 37,2 | 335,9 / 38,3 | 104,9 / 102,9 |
| `/connexion` à 20 | 118,9 / 78,9 | 119,9 / 82,0 | 100,8 / 103,9 |
| `/compte` à 20 | 96,7 / 104,6 | 96,9 / 100,7 | 100,3 / 96,2 |
| `/infos` à 100 | 80,4 / 130,4 ✗ | 80,1 / 117,3 ✗ | 99,6 / 89,9 |
| `/h/learning` à 100 | 216,4 / 40,4 | 240,7 / 35,0 | 111,2 / 86,6 |
| `/formations` à 100 | 110,4 / 101,8 | 105,8 / 99,9 | 95,9 / 98,1 |
| `/formations/1` à 100 | 234,5 / 36,4 | 240,5 / 37,4 | 102,6 / 102,7 |
| `/connexion` à 100 | 103,6 / 96,0 | 110,5 / 84,8 | 106,7 / 88,3 |
| `/compte` à 100 | 102,2 / 97,7 | 87,9 / 102,6 ✗ | 86,0 / 105,0 |

Dépassements par instance : BASE 2, 2, 2, 2, 2 ; T1 3, 3, 0, 2, 3. Dispersion du débit entre instances (moyenne / max) : REF-S 14,4 / 28,5 % ; BASE 14,3 / 28,6 % ; T1 11,7 / 29,5 %. C'est moins bruité que C1 (21 à 24 % en moyenne).

**`/compte` à 100 en C2** : l'écart est régulier sur les 5 instances (T1 entre 748 et 810 req/s, BASE entre 801 et 939). Mais en C1, sur le même point, T1 était au-dessus de BASE (104 %) et dans les seuils. Le constat ne se reproduit donc pas. Ce point est à surveiller lors des prochaines mesures. Aucun correctif ni investigation n'a été fait.

Nouvelle route, T1 contre BASE : `/fr/interpretation` 381,2 % à 20 et 273,1 % à 100 ; `/en/interpretation` 409,6 % et 305,3 % ; p95 entre 30 et 32 %.

## 5. Phase B C2 : P3 et routes neutres contre REF-D

| Point | BASE | T1 | T1 contre BASE |
|---|---|---|---|
| `/money/facture/EX-1` à 20 | 98,0 / 98,5 | 98,1 / 94,1 | 100,1 / 95,5 |
| `/shopping/mes-commandes/EX-1` à 20 | 96,6 / 103,7 | 99,7 / 101,8 | 103,3 / 98,2 |
| `/qr/EX-1` à 20 | 101,3 / 99,5 | 98,4 / 101,5 | 97,2 / 102,1 |
| `/money/facture/EX-1` à 100 | 95,5 / 103,8 | 95,5 / 104,3 | 100,0 / 100,5 |
| `/shopping/mes-commandes/EX-1` à 100 | 96,7 / 108,4 | 95,3 / 107,9 | 98,5 / 99,5 |
| `/qr/EX-1` à 100 | 92,4 / 107,3 | 91,3 / 102,2 | 98,9 / 95,2 |

Dispersion : REF-D 6,0 %, BASE 6,2 %, T1 7,6 % en moyenne.

## 6. Points de décision pour le propriétaire

Ce sont les mêmes que dans le rapport de contrôle, avec l'éclairage de C2 :
1. Valider la migration de `/interpretation` (cache statique, 307 depuis l'URL nue) comme modèle pour T2.
2. Les deux campagnes suffisent-elles pour poursuivre sous réserve ? Les seuls dépassements reproduits (`/infos`) existent déjà dans la base, et le 8e motif ne montre aucun coût cohérent.
3. Faut-il suivre `/infos` à 100 connexions, reproduit dans les deux campagnes, comme une extension de la réserve `/infos` ?
4. Autoriser, ou non, T2 à T7.

Données : `docs/m3/data/m2a-t1/c08-run2/` (brutes `camp-A/B.json`, `analyse-A/B.json`, `an-A/B.txt`, empreintes, horaires, serveurs).
