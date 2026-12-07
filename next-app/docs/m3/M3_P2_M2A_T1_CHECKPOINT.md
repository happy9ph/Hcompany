# M2-A / T1 — Rapport de contrôle (`/interpretation`)

Date : 6 déc. 2026 · Branche : `m2-a-transversal` · Base : `969f7ab0486a977748cd565d4b5e2d0d6829ff98` (HEAD de `m3-p2-m1-foundations`)
Commits : `d1e524b` (T0/T1 code) · `2d24542` (vérifications) · `3646f02` (scripts C-08) · + ce rapport et les données de campagne.
PR #35 : non touchée, non fusionnée. Vite et backend : non modifiés. Aucun déploiement.

**STATUT : T0 ET T1 EXÉCUTÉS. EN ATTENTE DE VOTRE REVUE. T2–T7 NON DÉMARRÉS.**

---

## 1. Ce qui a été fait

| Étape | Résultat |
|---|---|
| T0 | Relevé « avant » (HTTP + navigateur, 14 routes du lot, 47 routes privées) sans aucun code : `docs/m3/data/m2a-t0/`. |
| T1 | `/interpretation` migrée : fichiers `fr/(port)/interpretation/page.jsx` et `en/(port)/interpretation/page.jsx` (réexport de la page existante, contenu inchangé), entrée ajoutée dans `MIGRATED_ROUTES` (statique), 8ᵉ entrée du matcher dans `migrated-routes.js` et `proxy.js` (littéral identique, test de contrat vert). |

Fichiers modifiés (exception E-b : uniquement l'ajout de l'entrée) : `src/proxy.js` (+1 ligne), `src/lib/migrated-routes.js` (+1 route, +1 motif). Aucun autre changement de matcher, de routage, de sécurité ou de contrôle d'accès. Tests : `tests/m1-foundations.test.js` (compteurs 7→8 et 6→7, +3 tests). Script `verify-routes.mjs` : liste des pilotes dérivée du registre au lieu d'une liste figée (voir §6).

## 2. Résultats fonctionnels et HTTP

- Tests unitaires : **158 réussis, 0 échec**, aucun test supprimé ni ignoré.
- `verify-routes` : **1 967 vérifications OK, 0 échec**.
- `verify-m1` : 286 OK, 0 échec. `verify-m1-casse` (casse, langues inconnues, ids invalides) : 25 OK, 0 échec.
- Routes privées sans session : **47 observées, 0 écart** de destination finale par rapport à la Phase 1, 0 requête non-GET. Comportement d'authentification/autorisation inchangé.
- `/interpretation` (avant → après) :

| URL | Avant (T0) | Après (T1) |
|---|---|---|
| `/interpretation` | 200, dynamique `no-store` | **307 → `/fr/interpretation`**, `private, no-store`, `Vary: Cookie, Accept-Language`, sans `Set-Cookie` |
| `/interpretation?x=1&y=%C3%A9` | 200 | **307 → `/fr/interpretation?x=1&y=%C3%A9`** (requête conservée octet pour octet) |
| `/fr/interpretation` | 404 | **200**, statique, `s-maxage=31536000`, `x-nextjs-cache: HIT` |
| `/en/interpretation` | 404 | **200**, statique, idem |

- Casse (`/FR/…`, `/En/…`), langues inconnues : 404 natifs inchangés.
- Contenu : identique à la page actuelle. Sous `/en/interpretation` le contenu reste **en français** : c'est une **limite linguistique documentée**, pas une traduction anglaise.

## 3. Navigateur et hydratation

Chromium, bureau 1440 px et iPhone 13, 3 chargements par URL, 14 routes × 3 variantes de préfixe × 2 vues = **84 contrôles** : 0 page avec erreur de console, **0 erreur d'hydratation**, 0 débordement horizontal, 0 texte instable. Pour `/interpretation` (nue, `/fr`, `/en`) : 200, `<html lang>` = `fr` / `fr` / `en`, aucune erreur. Résultat identique au relevé T0 sur les 84 contrôles.

## 4. Impact de la 8ᵉ entrée du matcher

Mesure T1 contre BASE (même code, sans l'entrée), protocole C-08 inchangé (5 instances par build, 5 tours, 3 000 requêtes par point, 20 et 100 connexions).

- Phase A (pages pilotes, 12 points) : débit T1/BASE entre 91 % et 127 %, p95 jusqu'à 118,7 % (`/compte`@20). Pas de dégradation cohérente (les points sont tantôt au-dessus, tantôt en dessous de 100 %).
- Phase B (routes neutres, 6 points) : débit T1/BASE de 97,2 % à 105,2 %, p95 de 94,3 % à 105,8 %.
- Lecture prudente : **aucun surcoût détectable au-dessus du bruit**. Le bruit de cette campagne (dispersion entre instances jusqu'à 48 %) ne permet pas d'exclure un coût de quelques pourcents. Je ne conclus pas à « zéro impact ».

Nouvelle route (T1 `/fr|/en` statique contre l'état actuel dynamique sans préfixe) : débit 280 % à 415 %, p95 23 % à 31 % : nettement plus rapide.

## 5. Mesures C-08 mises à jour

Références : REFS (`3a5bffc`) pour les pilotes, REFD (`05ff2e0`) pour les routes neutres. Valeur d'un build = médiane des 5 instances, chacune = médiane de 5 tours. Seuils inchangés : débit ≥ 90 %, p95 ≤ 125 %. 1 650 points, 0 erreur.

**Phase A — pilotes contre REFS** (✗ = dépassement)

| Point | BASE débit / p95 | T1 débit / p95 |
|---|---|---|
| `/infos` @20 | 66,4 % / 231,2 % ✗ | 84,6 % / 172,8 % ✗ |
| `/h/learning` @20 | 345,2 % / 39,6 % | 314,0 % / 41,5 % |
| `/formations` @20 | 123,3 % / 79,7 % | 127,7 % / 80,3 % |
| `/formations/1` @20 | 335,9 % / 35,2 % | 333,9 % / 35,8 % |
| `/connexion` @20 | 123,6 % / 85,7 % | 117,6 % / 77,5 % |
| `/compte` @20 | 82,3 % / 195,1 % ✗ | 82,5 % / 231,5 % ✗ |
| `/infos` @100 | 76,5 % / 132,8 % ✗ | 86,3 % / 123,9 % ✗ (débit) |
| `/h/learning` @100 | 244,9 % / 38,0 % | 252,5 % / 38,5 % |
| `/formations` @100 | 102,8 % / 85,3 % | 106,9 % / 84,5 % |
| `/formations/1` @100 | 262,8 % / 31,8 % | 281,2 % / 34,6 % |
| `/connexion` @100 | 115,7 % / 86,8 % | 106,6 % / 91,9 % |
| `/compte` @100 | 92,6 % / 112,7 % | 96,2 % / 101,4 % |

BASE : 3/12 dépassements. T1 : 3/12 dépassements, aux mêmes points. Dépassements par instance (sur 12 points) : BASE [4,2,3,2,4], T1 [4,4,3,3,3].

**Phase B — routes neutres contre REFD**

| Point | BASE débit / p95 | T1 débit / p95 |
|---|---|---|
| `/money/facture/EX-1` @20 | 95,5 % / 100,6 % | 97,1 % / 101,9 % |
| `/shopping/mes-commandes/EX-1` @20 | 96,3 % / 104,0 % | 97,5 % / 104,8 % |
| `/qr/EX-1` @20 | 94,1 % / 113,4 % | 95,6 % / 107,0 % |
| `/money/facture/EX-1` @100 | 97,1 % / 105,4 % | 102,2 % / 104,8 % |
| `/shopping/mes-commandes/EX-1` @100 | 95,4 % / 98,3 % | 92,7 % / 103,1 % |
| `/qr/EX-1` @100 | 93,2 % / 104,6 % | 96,0 % / 110,6 % |

BASE : 0/6. T1 : 0/6.

**Contexte de bruit** : dispersion entre instances (max−min / médiane) phase A : REFS moy. 21,4 % (max 45,7), BASE 24,3 % (max 47,7), T1 21,2 % (max 43,4) ; phase B : 13,5 / 13,1 / 16,8 %. Cette campagne est plus bruitée et, en phase A, plus défavorable que la campagne C3 de M1 (2/18 dépassements avec les mêmes sources que BASE). Je n'ai pas d'explication établie : même VM (2 vCPU), mêmes sources que C3. Je ne l'attribue pas à T1 puisque BASE montre les mêmes dépassements.

## 6. Statut des deux réserves héritées de M1

Elles restent **ouvertes** et ne sont **pas présentées comme conformes à C-08**.

1. **`/fr|en/infos` à 20 connexions** (M1 : 88,0 %). Mesuré ici : BASE **66,4 %** (instances 61,5 à 71,2 %), T1 **84,6 %** (instances 73,6 à 94,9 %). Sous le seuil de 90 % en médiane pour BASE comme pour T1, p95 172,8 % (T1) / 231,2 % (BASE). La réserve est **pire que dans M1** pour BASE. Elle se dégrade avec le bruit de la campagne, pas à cause de T1 (T1 est meilleur que BASE sur ce point, 127,4 % de débit relatif ; je n'en tire pas de conclusion, c'est dans le bruit).
2. **`/money/facture/EX-1` à 100 connexions** (M1 : 89,5 %). Mesuré ici : BASE 97,1 % (instances 90,0 à 99,7 %), T1 **102,2 %** (instances 89,0 à 109,7 %). Au-dessus du seuil en médiane dans cette campagne, avec une instance T1 à 89,0 % et p95 jusqu'à 118 %. Cette mesure unique ne lève pas la réserve ; la décision vous appartient.

À noter : `/compte`@20 (82,3 %) et `/infos`@100 (76,5 % / 86,3 %) dépassent aussi en phase A. Ce sont des **dépassements supplémentaires par rapport à ce que M1 avait rapporté** pour BASE dans la campagne la plus récente ; ils sont présentés tels quels pour décision, pas intégrés à la réserve.

## 7. Régressions et écarts

1. **En-têtes de cache de `/interpretation`** : passe de dynamique `no-store` à statique en cache (`s-maxage=31536000`) sous `/fr` et `/en`. C'est voulu (route statique, sans jeton ni cookie), mais c'est un changement de comportement à valider.
2. **`/interpretation` nue répond désormais 307** vers `/fr/interpretation` (et non plus 200). C'est la conséquence attendue de la migration ; la requête est conservée.
3. **Script `verify-routes.mjs`** : 10 échecs après T1 dus à une liste figée de pages pilotes (défaut du script, pas de l'application). Corrigé en dérivant la liste du registre ; résultat 1 967 OK, 0 échec.
4. **Empreintes des builds** : sources et `BUILD_ID` identiques avant et après les campagnes. L'empreinte du dossier `.next/server` change entre « avant » et « après » pour les 20 builds, y compris les références inchangées : `next start` y écrit des fichiers de cache ISR à l'exécution (≈ 260 à 470 fichiers). C'est attendu et ne signale pas une modification de code.
5. **CPU par requête** : non comparable entre BASE et T1, car la moyenne de BASE inclut la route dynamique `/interpretation` sans préfixe (1,65 contre 1,03 ms en phase A). Ne pas l'utiliser comme mesure du coût du matcher.

Aucune régression fonctionnelle, de sécurité, d'hydratation ni de contrôle d'accès observée.

## 8. Limites

Une seule VM de 2 vCPU, `next start`, serveurs et client épinglés sur deux cœurs, backend non branché (`API_ORIGIN` absent). Bruit élevé en phase A. Les chiffres C-08 décrivent cette VM, pas la production.

## 9. Points de décision pour le propriétaire

1. Valider la migration de `/interpretation` (cache statique, 307 de l'URL nue) comme modèle des routes statiques de T2.
2. Dire si la campagne de phase A, plus défavorable que C3, appelle une **mesure ciblée complémentaire** (par exemple `/infos`@20 et `/compte`@20 seulement, plus de tours) avant T2, ou si les mesures actuelles suffisent pour continuer sous réserve.
3. Confirmer que les dépassements `/compte`@20 et `/infos`@100 sont suivis comme une réserve distincte ou rattachés à la réserve 1.

Je ne démarre ni T2, ni T3–T7, ni M2-B sans votre autorisation écrite.

## 10. Données

`docs/m3/data/m2a-t0/` (référence avant) · `docs/m3/data/m2a-t1/` (HTTP, navigateur, routes privées, vérifications) · `docs/m3/data/m2a-t1/c08/` (scripts, `camp-A/B.json` brutes, `analyse-A/B.json`, `an-A/B.txt`, empreintes avant/après, journaux).

Statut : **M2-A T1 TERMINÉ — CHECKPOINT PROPRIÉTAIRE REQUIS AVANT T2–T7. AUCUNE FUSION. AUCUN DÉPLOIEMENT.**
