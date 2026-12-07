# M2-A : rapport final de clôture (T7)

Date : 6 décembre 2026. Branche `m2-a-transversal`, base `969f7ab`, sans PR. PR #35 non touchée.
**STATUT : M2-A TECHNIQUEMENT TERMINÉ, AVEC RÉSERVES DE PERFORMANCE ACCEPTÉES. C-08 NON PLEINEMENT SATISFAIT (seuils inchangés). AUCUN MERGE, AUCUN DÉPLOIEMENT.**

Les quatre critères de clôture fixés par le propriétaire sont remplis (§6). Aucun défaut bloquant n'a été trouvé.

## 1. Périmètre livré

19 routes sous `/fr` et `/en`, dont 13 ajoutées par M2-A (les 6 pilotes de M1 sont inchangés).

| Lot | Routes | Rendu | Validation |
|---|---|---|---|
| T1 | `/interpretation` | statique | acceptée le 6 déc. (06:44) |
| T2 | `/confidentialite`, `/conditions`, `/creer-un-compte`, `/bienvenue`, `/partenaires/u-study` | statique | point A, validé |
| T3 | `/services/:slug` (5 valeurs), `/partenaires/:slug` (lukondo, confismila) | statique, liste fermée (`dynamicParams = false`) | point A, validé |
| T4 | layouts `fr/` et `en/` des coques `(site)`, `(console)`, `app` | — | point B, validé |
| T5 | `/app` (accueil seul) ; `/dashboard`, `/settings`, `/admin`, `/agent` | statique ; dynamique `no-store` | point B, validé |
| T6 | adaptateur `LocalLink`, `NavLink` sans préfixe, 10 composants de la Phase 1 | — | point B, validé |

Commits : `d1e524b`, `2d24542`, `3646f02`, `17c093c`, `8b863a8` (T0/T1) ; `14f16bb`, `4893064`, `a4493cd`, `85b92ec` (T2/T3, point A) ; `1140286`, `6a1438a`, `acec527`, `899627b`, `7c67709` (T4 à T6, investigation `/compte`, point B) ; ce rapport.

## 2. Vérification complète T7 (build neuf de `7c67709`)

Build : `.next` supprimé, `next build` neuf (BUILD_ID `UiOLyI7c64FilwYrHValZ`), `next start` sans `API_ORIGIN`. Second build neuf avec `API_ORIGIN` pour `verify-proxy`. Relevés : `docs/m3/data/m2a-t7/verif/`.

| # | Exigence du propriétaire | Contrôle | Résultat |
|---|---|---|---|
| 1 | Build neuf | `next build` | réussi, 0 erreur |
| 2 | Suites de tests obligatoires | vitest | **190 réussis / 190**, 12 fichiers, 0 ignoré, aucun `.skip`/`.only` |
| 2 | | `verify-m1` (1er sur serveur neuf) | 286 OK, 0 échec |
| 2 | | `verify-proxy` (proxy API, build `API_ORIGIN`) | 34 OK, 0 échec |
| 2 | | `verify-previews` | 56 OK, 0 échec |
| 3 | Routes migrées, exclues, 404 | `verify-routes` | 2 047 OK, 0 échec |
| 3 | | `verify-m1-casse` (272 URL invalides) | 25 OK, 0 échec |
| 3 | | `t7-http` (contrôles ciblés, ci-dessous) | 61 OK, 0 échec |
| 3 | | `verify-m2a` contre la référence T0 | 14 routes : « nue 200 / préfixe 404 » → « nue 307 / préfixe 200 » ; 84 contrôles navigateur, 0 erreur |
| 4 | Layouts fr et en | `verify-lang` ; `t7-http` | 78 OK ; 26 pages, `<html lang>` correct, sans cookie |
| 4 | | `verify-hydration` | 570 chargements, 0 erreur de console ni d'hydratation |
| 5 | Navigation et liens internes | `verify-m2a-nav` | 48 pages, 84 liens, **0 échec** |
| 5 | | `verify-m1-browser` | 61 OK, 0 échec |
| 6 | 47 routes privées | `verify-private-routes` | 0 écart avec le relevé de la Phase 1, 0 requête non-GET |
| 6 | | comparaison avec T0 (`private-vs-t0.txt`) | **0 écart** de destination, d'aperçu et de connexion |
| 7 | Backend et Vite | `git diff 969f7ab..HEAD` hors `next-app/` | **0 fichier** (`src/` Vite, `api/`, racine intacts) |
| 8 | Registre et matcher | `registre-matcher.mjs` + test de contrat | matcher littéral = `PROXY_MATCHER` (20 motifs), 19 routes au registre, aucun motif D-02/D-03 |
| 9 | État Git | `git-state.txt` | voir §5 |

Contrôles ciblés `t7-http` :
- **Routes exclues**, aucune redirection de langue : 6 routes à jeton ou code (D-03) avec paramètres, `/`, `/partenaires/h-learning`, `/app/money`, `/app/factures`, `/money`, slugs inconnus, `/oauth-callback`, `/qr/ABC123`. Et `/fr`, `/en` (D-02) inchangées.
- **404 natifs** : routes D-03 et `/app/*` sous préfixe, slugs hors liste, sous-chemins des pages T5, casse invalide (`/FR`, `/En`), préfixe inconnu.
- **Redirection** : choix de la langue cookie > Accept-Language > fr, `no-store`, aucun cookie créé.

## 3. Éléments validés

T1 à T6 et leurs ajustements de tests et scripts (décisions du 6 déc. à 06:44, 13:31 et 20:38, heure de Lusaka). Correction `StoreBadges` (`a4493cd`). Registre unique et matcher étroit synchronisés par test de contrat. Listes fermées sans entrée de cache pour les valeurs inconnues (0 fichier créé pour 1 000 slugs invalides, point A). Contrôle d'accès, sessions et routes privées inchangés.

## 4. Réserves acceptées et limites connues

**Réserves de performance (C-08 non pleinement satisfait, seuils inchangés : débit ≥ 90 %, p95 ≤ 125 %)**. Sans nouvelle campagne, conformément à la décision du propriétaire. Dernière mesure : point B, 2 000 points, 0 erreur.

| Réserve | Dernière mesure (T6 contre référence) | BASE (avant M2-A) | Statut |
|---|---|---|---|
| `/infos` à 20 connexions | 86,3 % / p95 135,4 % ✗ | 68,3 % ✗ | acceptée, historique (antérieure à M2-A) |
| `/infos` à 100 connexions | 89,1 % / p95 97,9 % ✗ | 78,1 % ✗ | acceptée, récurrente |
| `/money/facture/EX-1` à 100 connexions | 96,3 % / p95 111,4 % | 95,7 % | acceptée, maintenue (dans les seuils aux 4 dernières campagnes) |
| `/compte` à 100 connexions | 93,2 % / p95 108,8 % | 104,2 % | **acceptée, sous surveillance** |

`/compte` : les campagnes complètes ont montré des écarts répétés face à BASE (86 à 90 % dans 3 campagnes sur 4), mais l'investigation isolée n'a pas montré de différence significative (100,4 %, p = 1,0). Ce n'est **pas une régression confirmée**, et la réserve est maintenue. Pas de seconde investigation ni de correctif (décision du 6 déc., 20:38). À suivre dans les prochains contrôles de performance.

Gains mesurés : les routes devenues statiques (`/interpretation`, routes T2/T3, `/app`) servent de 2,6 à 4,8 fois plus de requêtes que la version sans préfixe. Les pages restreintes T5 sont au niveau de la route historique (98,7 à 110,6 %).

**Limites connues (non bloquantes)** :
- Contenu en français sous `/en`, textes légaux compris (D-11) : ce n'est pas une traduction, c'est une limite acceptée.
- `<div lang="fr">` du layout historique `(site)`/`(console)` conservé sous `/en` (`<html lang="en">` est correct).
- Sous-routes `/app/*`, `/partenaires/h-learning`, routes D-03 (M2-B) et `/`, `/fr`, `/en` (D-02) restent sans préfixe, hors M2-A.
- Mesures locales (4 CPU, `next start`, backend non branché) : elles ne décrivent pas la production. Routes `/en` non mesurées (même structure que `/fr`).

## 5. État de la branche

- HEAD local = `origin/m2-a-transversal` = `7c67709` avant ce rapport, puis ce commit ; arbre de travail propre ; 14 commits depuis `969f7ab`, tous sur cette branche.
- `main` à `fe5247c` (1er déc.) : aucun commit M2-A. PR #35 : ouverte, non mergée, tête `969f7ab` inchangée. Aucune PR créée.
- **Aucun merge de branche ou de PR. Aucun déploiement en préproduction ou en production** (aucun déploiement listé par l'API GitHub).
- Aucune modification du backend, de Vite, des règles d'accès ou des sessions. M2-B non démarré.

## 6. Critères de clôture

| Critère | Statut |
|---|---|
| Tous les contrôles obligatoires passent | **Oui** (§2, 0 échec) |
| Aucun défaut fonctionnel ou de sécurité bloquant | **Oui**, aucun trouvé |
| Aucun changement hors périmètre | **Oui** : seuls `next-app/src/app/{fr,en}`, `LocalLink`, 10 imports de composants, `StoreBadges`, registre et proxy (ajouts seulement) |
| Réserves de performance intégralement documentées | **Oui** (§4) |
| État réel de la branche confirmé | **Oui** (§5) |

**Défauts bloquants : aucun.**

Travaux arrêtés après T7. La suite (merge, déploiement, M2-B ou autre mission) relève de la décision du propriétaire.
