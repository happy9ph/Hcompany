# M2-A : investigation isolée de `/compte` à 100 connexions (sans correctif)

Date : 6 décembre 2026. Autorisée par la décision du propriétaire sur le point de contrôle A. **Aucun correctif appliqué, aucun code modifié pour cette investigation.**

## 1. Conclusion

**L'écart ne se reproduit pas dans des conditions identiques.** Sur les mêmes builds que ceux du point de contrôle A, mesurés côte à côte avec deux fois plus de tours, `/compte` à 100 connexions donne :
- T3 (M2-A) : **100,4 %** de BASE ;
- T1 : **101,8 %** de BASE.

La différence avec BASE n'est pas significative (p = 1,0 et p = 0,57, permutation exacte sur les valeurs des instances). Les dépassements de C2 et du point de contrôle A s'expliquent par la variabilité d'un tour à l'autre (voir §4), pas par une propriété des builds M2-A. Je ne trouve aucun défaut fonctionnel ni régression technique.

La réserve « `/compte` à 100 connexions » reste dans les rapports comme demandé. Je recommande de la maintenir en **surveillance**, et de ne pas la qualifier de régression.

## 2. Protocole

- **Builds réutilisés tels quels** (aucun rebuild) : BASE_a à e et T3_a à e du point de contrôle A (`969f7ab`, `a4493cd`), et T1_a à e de la campagne C2 (`2d24542`). Ce sont exactement les binaires qui avaient produit les dépassements.
- 15 serveurs `next start` sur le CPU 0, client `bench4.mjs` inchangé sur le CPU 1. Ordre des serveurs tournant à chaque tour.
- **10 tours** (contre 5 en C-08), 3 000 requêtes par point, 20 et 100 connexions.
- `/compte` (point suspect) et `/connexion` (témoin : page statique voisine, même groupe et même layout).
- 600 points, 0 erreur, de 11:33 à 12:07 UTC.
- Limite : pendant cette mesure, j'ai mené en parallèle les builds et tests de T4 à T6, épinglés sur les CPU 2 et 3 (jamais 0 ni 1). Les 15 serveurs alternent à chaque point, donc une perturbation éventuelle les touche tous de la même façon.

## 3. Résultats

Débit en % de BASE (médiane des 10 tours par instance, puis médiane des 5 instances), et p95 en % de BASE :

| Point | T1 | T3 (M2-A) | Instances T3 (req/s) | Instances BASE (req/s) |
|---|---|---|---|---|
| `/compte` à 100 | 101,8 % / 100,8 % | **100,4 % / 98,2 %** | 725, 761, 860, 825, 745 | 723, 762, 758, 756, 791 |
| `/compte` à 20 | 95,0 % / 99,2 % | 95,1 % / 88,2 % | 1012, 1019, 1158, 1248, 1042 | 1076, 1096, 954, 1108, 1255 |
| `/connexion` à 100 (témoin) | 95,4 % / 98,9 % | 100,0 % / 101,2 % | 809, 828, 721, 807, 735 | 827, 807, 813, 805, 745 |
| `/connexion` à 20 (témoin) | 95,8 % / 100,5 % | 100,5 % / 93,5 % | 989, 1030, 1203, 1153, 1059 | 1029, 1003, 1096, 1053, 1131 |

- Moitiés de campagne (tours 1-5 puis 6-10), `/compte` à 100 : T3 à 101,4 % puis 100,8 % de BASE. Le résultat est stable.
- CPU serveur par requête, `/compte` à 100 : BASE 1,306 ms, T3 1,290 ms, T1 1,273 ms. Aucun surcoût de traitement.
- Réponse HTTP de `/fr/compte` : même taille (11 080 octets, 2 843-2 845 compressés), mêmes en-têtes, même HTML aux noms de fichiers JS près. Pour cette requête, BASE et M2-A envoient le même travail.
- `/fr/compte` n'atteint jamais le proxy, dans BASE comme dans M2-A : le matcher ne contient que les chemins sans préfixe. Le 8e à 20e motif du matcher ne peut donc pas intervenir sur ce point mesuré.

## 4. Sources de variabilité examinées

| Source | Constat |
|---|---|
| Variabilité d'un tour à l'autre | Rapport T3/BASE par tour, `/compte` à 100 : point A 104, 103, 101, **77, 78** % ; investigation 93, 81, 112, 100, 101, 94, 92, 105, 97, 95 %. Le témoin `/connexion` au point A : 98, 130, 104, 113, 131 %. Avec 5 tours, deux tours défavorables suffisent à faire passer la médiane sous 90 %. |
| Dispersion entre instances | De 15 à 35 % de débit selon la campagne (max−min / médiane), du même ordre pour REF-S, BASE et M2-A. |
| Code exécuté | Identique pour `/fr/compte` (même page réexportée, même layout, même HTML) ; le proxy n'est pas invoqué. |
| Taille de l'arbre de routes | L'arbre `fr` de T3 compte plus d'entrées (41 contre 19), mais le témoin `/connexion`, dans le même arbre, ne montre aucun effet, et `/compte` non plus dans cette investigation. |
| Machine (VM partagée) | C1 sur 2 vCPU, C2, le point A et l'investigation sur 4 CPU. Les dépassements apparaissent sur des tours isolés, sans régularité selon la build. |

## 5. Recommandation

1. Garder la réserve « `/compte` à 100 connexions » visible, en surveillance, sans la qualifier de régression.
2. Pour les prochaines campagnes C-08 (point B, T7), garder le protocole inchangé. En annexe, pour aider la lecture, présenter aussi le rapport par tour des points en réserve.
3. Aucun correctif proposé : rien n'indique un défaut à corriger.

Données : `docs/m3/data/m2a-compte/` (`camp.json` brut, `analyse.json`, `an.txt`, scripts `start.sh`, `run.sh`, `an.mjs`).
