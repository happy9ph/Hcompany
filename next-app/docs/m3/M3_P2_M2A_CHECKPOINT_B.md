# M2-A : point de contrôle B (T4 + T5 + T6)

Date : 6 décembre 2026. Branche `m2-a-transversal`, sans PR. PR #35 non touchée. **Aucun merge, aucun déploiement** (ni production, ni préproduction). Vite et backend : diff vide depuis la base `969f7ab`.
**STATUT : T4, T5 ET T6 EXÉCUTÉS. EN ATTENTE DE LA REVUE DU PROPRIÉTAIRE. T7 NON DÉMARRÉ.**

## 1. Fichiers et commits

| Commit | Contenu |
|---|---|
| `1140286` | T4 : layouts par langue `fr/` et `en/` des coques `(site)`, `(console)` et `app` (réexport du layout historique ; `lang` constant par dossier pour `app`) |
| `6a1438a` | T5 : `/app` (accueil seul, statique) et `/dashboard`, `/settings`, `/admin`, `/agent` (rendu dynamique, `force-dynamic` comme la route historique) sous `/fr` et `/en` ; registre +5 routes, matcher +5 entrées exactes ; tests et scripts de vérification ajustés (§6) |
| `acec527` | T6 : adaptateur `src/components/LocalLink.jsx` ; 10 composants de la Phase 1 passent de `next/link` à l'adaptateur ; `NavLink` calcule le lien actif sans préfixe ; script `verify-m2a-nav.mjs` ; tests `m2a-nav.test.jsx` |
| `899627b` | Investigation isolée de `/compte` (sans correctif), relevés de vérification et scripts C-08 du point B |
| *(ce commit)* | Rapport du point B et données brutes de la campagne C-08 |

Total T4 à T6 : 33 fichiers, +271 / −20 lignes. Fichiers de code partagés modifiés : `src/proxy.js` et `src/lib/migrated-routes.js` (exception E-b, ajouts seulement), `src/components/NavLink.jsx` et 9 autres composants (une ligne d'import chacun). **Aucun changement** de contrôle d'accès, de session, de règle de sécurité, de routes à jeton ou code (M2-B), du backend ou de Vite.

## 2. Couverture des layouts et des routes

**Layouts (T4)** : `fr/(site)`, `en/(site)`, `fr/(console)`, `en/(console)`, `fr/app`, `en/app`. Les coques `(site)` et `(console)` réexportent le layout historique sans le modifier. Limite documentée : ce layout porte `<div lang="fr">` sur le contenu ; sous `/en`, `<html lang="en">` est correct mais ce `div` reste `fr` (comme le contenu, non traduit).

**Routes M2-A migrées à ce jour (19 sur le matcher, 20 motifs)** :
- T1 : `/interpretation`
- T2 : `/confidentialite`, `/conditions`, `/creer-un-compte`, `/bienvenue`, `/partenaires/u-study`
- T3 : `/services/:slug` (5 valeurs), `/partenaires/:slug` (2 valeurs)
- T5 : `/app` (exact), `/dashboard`, `/settings`, `/admin`, `/agent`

**Hors périmètre, inchangées** : les sous-routes `/app/*` (`/app/money`, `/app/factures`…), qui restent servies sans préfixe et ne passent pas par le proxy ; `/partenaires/h-learning` ; les 6 routes à jeton ou code (D-03) ; `/`, `/fr`, `/en` (D-02).

Comportement HTTP des routes T5 (`data/m2a-ckB/verif/verify-m2a.json`) : `/dashboard?x=1&y=é` → 307 vers `/fr/dashboard?x=1&y=%C3%A9`, `private, no-store`, `Vary: Cookie, Accept-Language`, aucun cookie créé. `/fr|en/dashboard`, `/settings`, `/admin`, `/agent` → 200, `private, no-cache, no-store` (identique à la route historique, aucune mise en cache). `/fr|en/app` → 200 statique, cache HIT.

## 3. Cohérence de la localisation

- `<html lang>` = constante du dossier (`fr` ou `en`) sur toutes les routes migrées : `verify-lang` 78 OK, 0 échec.
- Liens internes (T6) : `verify-m2a-nav` parcourt 48 pages migrées (fr et en, navigateur dans la langue opposée) et vérifie 84 liens distincts : **0 échec** (aucun double préfixe, aucun lien migré sans préfixe, aucun préfixe sur une route non migrée, aucun 404/5xx). Le même script donnait **34 échecs sur `6a1438a`** (avant T6) : c'est ce que T6 corrige.
- Tests de structure : aucun import direct de `next/link` hors de l'adaptateur, aucun lien codé en dur vers `/fr/` ou `/en/`.
- Limites maintenues : textes légaux et contenu des pages en français sous `/en` (D-11, pas de traduction) ; `<div lang="fr">` du layout historique (§2).

## 4. Routes privées et sessions

- `verify-private-routes` : 47 routes privées, **0 écart** de destination finale avec le relevé de la Phase 1, 0 requête non-GET.
- Comparaison avec le relevé T0 de M2-A : **0 écart** de destination, d'indicateur « aperçu » et d'indicateur « connexion » sur les 47 routes. Les 4 pages restreintes de T5 affichent sous `/fr` et `/en` exactement ce qu'elles affichaient sans préfixe.
- Le proxy ne crée aucun cookie et ne lit pas la session ; les pages T5 restent dynamiques et `no-store`. Aucune règle d'accès (D-08) n'a été touchée.

## 5. Tests de navigation

| Contrôle | Résultat |
|---|---|
| `verify-m2a-nav` | 48 pages, 84 liens, 0 échec |
| `verify-m2a` (navigateur bureau et mobile, 14 routes) | 84 contrôles, 0 erreur de console, 0 erreur d'hydratation, 0 débordement |
| `verify-m1-browser` | 61 OK, 0 échec |
| vitest `m2a-nav.test.jsx` | `LocalLink` (préfixe selon la page, routes non migrées inchangées), `NavLink` (lien actif sans préfixe), contrôles de structure |

## 6. Non-régression (build neuf de `acec527`)

| Contrôle | Résultat |
|---|---|
| vitest | **190 réussis, 0 échec, 0 ignoré**, 12 fichiers ; aucun test supprimé ni désactivé (174 → 190) |
| `verify-routes` | 2 047 OK, 0 échec |
| `verify-m1` | 286 OK, 0 échec |
| `verify-m1-casse` | 25 OK, 0 échec (272 URL invalides) |
| `verify-lang` | 78 OK, 0 échec |
| `verify-hydration` | 570 chargements, 0 erreur |
| Diff Vite et backend depuis `969f7ab` | vide |

Ajustements de tests et scripts existants, tous dus au passage de `/app` et `/dashboard` en routes migrées (T5) : ces chemins servaient d'exemples de « route non migrée ». Ils sont remplacés par `/app/money`, `/app/factures` et `/money`, qui restent hors périmètre (`m1-router.test.jsx`, `verify-m1.mjs`, `verify-m1-browser.mjs`). Les compteurs du matcher passent de 15 à 20 motifs et de 14 à 19 routes préfixées. Une attente a été ajoutée (`/app` → `/en/app`).

## 7. Performance (C-08, protocole inchangé)

20 builds neufs (REF-S `3a5bffc`, REF-D `05ff2e0`, BASE `969f7ab`, T6 `acec527`, 5 de chaque) ; 5 tours à ordre tournant ; 3 000 requêtes par point ; 20 et 100 connexions ; serveurs sur le CPU 0, client sur le CPU 1. **2 000 points, 0 erreur** (12:18 à 17:37 UTC). Sources et `BUILD_ID` identiques avant et après chaque phase (les fichiers `.next` changent par le cache ISR rempli à l'exécution, comme dans les campagnes précédentes). Seuils inchangés : débit ≥ 90 %, p95 ≤ 125 %.

**Phase A, pilotes contre REF-S** (débit / p95, médiane des 5 instances) :

| Point | BASE | T6 | T6 contre BASE |
|---|---|---|---|
| `/infos` à 20 | 68,3 / 162,2 ✗ | **86,3 / 135,4 ✗** | 126,2 / 83,4 |
| `/h/learning` à 20 | 336,4 / 39,5 | 339,6 / 37,6 | 101,0 / 95,3 |
| `/formations` à 20 | 127,2 / 80,2 | 126,9 / 74,7 | 99,8 / 93,2 |
| `/formations/1` à 20 | 326,5 / 37,0 | 333,5 / 35,8 | 102,1 / 96,8 |
| `/connexion` à 20 | 117,0 / 77,3 | 121,3 / 75,9 | 103,7 / 98,2 |
| `/compte` à 20 | 92,4 / 106,9 | 92,5 / 109,4 | 100,0 / 102,4 |
| `/infos` à 100 | 78,1 / 121,2 ✗ | **89,1 / 97,9 ✗** | 114,1 / 80,8 |
| `/h/learning` à 100 | 230,1 / 39,1 | 258,8 / 36,4 | 112,5 / 93,0 |
| `/formations` à 100 | 105,6 / 97,6 | 98,1 / 104,5 | 92,8 / 107,1 |
| `/formations/1` à 100 | 241,3 / 38,6 | 238,2 / 42,3 | 98,7 / 109,4 |
| `/connexion` à 100 | 106,6 / 95,0 | 109,9 / 93,1 | 103,1 / 98,0 |
| `/compte` à 100 | 104,2 / 103,7 | 93,2 / 108,8 | **89,5** / 104,9 |

BASE 2/12, T6 2/12 (les deux sur `/infos`). Par instance : BASE 2, 1, 2, 2, 2 ; T6 1, 3, 2, 2, 2. Dispersion du débit entre instances (moyenne / max) : REF-S 16,8 / 29,8 % ; BASE 15,8 / 37,1 % ; T6 13,6 / 21,0 %.
`/interpretation` (T6 `/fr` contre BASE sans préfixe) : débit 381,3 % et 265,1 %, p95 32,9 % et 32,4 %.

**Phase B, P3 et neutres contre REF-D** : BASE 0/6, T6 0/6. Débit de T6 entre 90,8 et 97,6 %, p95 entre 98,3 et 113,6 %. `/money/facture/EX-1` à 100 : 96,3 % / 111,4 %. T6 contre BASE : débit entre 97,1 et 100,6 %. Aucun effet mesurable du matcher à 20 motifs sur les routes qui n'y figurent pas.

**Phase C, routes T5** (T6 `/fr` contre BASE sans préfixe, pas de référence REF) :

| Route | à 20 (débit / p95) | à 100 (débit / p95) |
|---|---|---|
| `/app` (statique) | 299,3 / 40,5 | 271,0 / 37,4 |
| `/dashboard` | 107,0 / 91,1 | 105,6 / 85,9 |
| `/settings` | 103,4 / 98,2 | 98,7 / 97,5 |
| `/admin` | 105,8 / 88,3 | 110,6 / 96,1 |
| `/agent` | 106,7 / 98,9 | 107,7 / 101,1 |

Aucun dépassement. Les 4 pages restreintes restent dynamiques et `no-store`, donc au niveau de la route historique ; `/app` devient statique, d'où le gain.

## 8. Statut des réserves

| Réserve | C1 (T1) | C2 (T1) | Point A (T3) | Point B (T6) | Statut |
|---|---|---|---|---|---|
| 1. `/infos` à 20 (historique) | ✗ 84,6 % | ✗ 95,1 % / p95 126,0 % | 96,3 % / 122,8 % | **✗ 86,3 % / p95 135,4 %** | **Ouverte.** BASE plus bas encore (68,3 %) : défaut antérieur à M2-A |
| 2. `/infos` à 100 (récurrent) | ✗ 86,3 % | ✗ 80,1 % | 97,8 % / 112,7 % | **✗ 89,1 %** / 97,9 % | **Ouverte, récurrente.** BASE en dépassement (78,1 %) |
| 3. `/money/facture/EX-1` à 100 (historique) | 102,2 % | 95,5 % | 93,3 % / 105,5 % | 96,3 % / 111,4 % | **Maintenue** à la demande du propriétaire ; dans les seuils pour la 4e fois |
| 4. `/compte` à 100 (surveillance) | 96,2 % | ✗ 87,9 % | ✗ 87,8 % | 93,2 % / 108,8 % | **Ouverte, sous surveillance** (voir ci-dessous) |

**Point 4 en détail.** Contre REF-S, T6 est dans les seuils cette fois (93,2 %). Mais contre BASE, M2-A est à 89,5 %, et le rapport T6/BASE par tour est sous 100 % à chacun des 5 tours (95, 87, 87, 71, 88 %). Débit par instance : T6 677, 552, 626, 589, 668 req/s ; BASE 644, 651, 735, 700, 715 ; REF-S 731, 693, 614, 672, 656.

Rapport M2-A / BASE à `/compte`@100 selon les campagnes : C1 104 %, C2 86 %, point A 90,3 %, point B 89,5 %. L'investigation isolée (`M3_P2_M2A_COMPTE_INVESTIGATION.md` : 600 points, 10 tours, mêmes builds, `/connexion` en témoin) donnait au contraire 100,4 % (T3) et 101,8 % (T1), sans différence significative (permutation p = 1,0 et 0,57), avec le même HTML et le même coût CPU par requête, et `/fr/compte` ne passe jamais par le proxy.

**Lecture honnête** : l'écart apparaît dans 3 campagnes complètes sur 4, mais pas quand `/compte` est mesurée seule avec un témoin. La cause n'est pas établie. Une hypothèse plausible est un effet de contexte lié au mélange de routes de la campagne (état du processus après les autres pilotes, cache, ramasse-miettes). Ce n'est pas démontré. **Je ne le qualifie ni de régression confirmée ni de bruit.** Proposition, soumise à décision : une seconde investigation, sans correctif, qui reproduit le mélange de routes et l'ordre de la campagne complète, en isolant `/compte` par alternance avec et sans les autres pilotes.

C-08 n'est **pas** pleinement satisfait. Seuils inchangés.

## 9. État de la branche

- `m2-a-transversal` poussée sur `origin`. Commits depuis la base : `d1e524b` … `899627b`, puis ce rapport.
- Aucune PR créée. PR #35 non touchée. **Aucun merge de branche ou de PR. Aucun déploiement en production ni en préproduction.**
- Aucune modification du backend, de Vite (diff vide), du contrôle d'accès, des sessions ni des routes M2-B.
- T7 non commencé.

## 10. Limites

Mesures locales (générateur et serveurs sur la même machine, 4 CPU, `next start`, backend non branché) : elles ne décrivent pas la production. Routes `/en` non mesurées (même structure que `/fr`). Phase C sans référence REF : comparaison contre l'état actuel sans préfixe. Contenu non traduit sous `/en` et `<div lang="fr">` du layout historique (limites documentées, §3).

## 11. Décisions attendues

1. Valider ou non T4, T5 et T6, et les ajustements de tests et scripts liés à T5 (§6).
2. Qualifier `/compte` à 100 connexions : surveillance continue, ou seconde investigation reproduisant le mélange de routes de la campagne (sans correctif).
3. Autoriser ou non T7 (clôture de M2-A, point de contrôle C).

Données : `docs/m3/data/m2a-ckB/verif/` (vérifications) et `docs/m3/data/m2a-ckB/c08/` (scripts, données brutes, analyses, empreintes).
