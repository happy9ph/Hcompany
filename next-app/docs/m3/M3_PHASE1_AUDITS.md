# M3 Phase 1 — Audits demandés par les décisions D-04, D-09 et D-10

4 décembre 2026. **Aucune suppression, aucune modification de comportement.** Constats seulement.

## 1. D-09 — `PageRenderer` et `page-specs.js`
### 1.1 Dépendants actuels (routes)
| Route | Gabarit | Coque | Pourquoi le générique |
|---|---|---|---|
| `/dashboard` | `Dashboard` | `ConsoleShell` | Aperçu de conception (D-07) |
| `/settings` | `FormView` | `SiteShell` | Aperçu de conception (D-07) |
| `/nouveau-mot-de-passe` | `Auth` (variante `reset`) | `AuthShell` | Aperçu de conception (D-07) |
| `/oauth-callback` | `Auth` (variante `oauth`) | `AuthShell` | Aperçu de conception (D-07) |

**Ce sont les seules routes qui dépendent du système générique.** Les 90 autres pages utilisent les composants Vite portés (`src/port/`), qui n'importent rien du système générique (vérifié par recherche d'imports).

### 1.2 Contenu du système générique
| Élément | Détail | Utilisé par |
|---|---|---|
| `components/PageRenderer.jsx` (51 lignes), `AccessGate.jsx` | Rendu, bandeau « Aperçu de conception », attribut de garde | 4 routes |
| `lib/page-specs.js` (129 lignes) | 93 spécifications ; **4 sont routées**, 89 sont des maquettes de secours **non routées** | PageRenderer ; tests |
| 15 gabarits (`templates/*`) | `Dashboard`, `FormView`, `Auth` routés ; les 12 autres (Hub, Recherche, Détail, Liste, Élément, Panier, Suivi, Légal, Carte, Lecteur, Vide, Accueil app) ne servent qu'aux maquettes non routées | PageRenderer |
| `lib/mock.js`, `lib/nav.js`, `lib/services.js` | Données fictives, menus, identités de service | Gabarits et coques |
| Coques `SiteShell`, `ConsoleShell`, `AuthShell`, `ThemeToggle`, `MobileMenu` | Utilisées par les 4 routes via les layouts `(site)`, `(console)`, `(auth)` | 4 routes |
| `AppShellPlaceholder` | **Plus utilisé** depuis le remplacement de `/app` par la coque Vite | Aucun |
| `components/ui/*` (Button, Card, Field…), `brand/Logo`, `NavLink` | Briques des gabarits | Gabarits, coques |
| Tests | `tests/m3-ui.test.js` (spec par page, liens, icônes, sérialisation) et une partie de `tests/routes.test.js` | — |

### 1.3 Pages nécessitant un remplacement
Aucune page n'a besoin d'un remplacement pour l'instant : les 4 aperçus doivent **rester** des aperçus (D-07). Les 89 maquettes non routées ne servent à aucune route.
Remplacement possible plus tard, par module : si une page portée échoue ou doit être remplacée par une version Next native (Phases 2–4), sa maquette sert de point de départ.

### 1.4 Plan de remplacement progressif proposé (aucune suppression avant validation)
1. **Maintenant** : tout garder ; ajouter un test qui échoue si une route non listée importe `PageRenderer` (détecte une dépendance cachée).
2. **Étape A (sûre)** : supprimer seulement `AppShellPlaceholder` (aucun importeur).
3. **Étape B** : isoler les 4 aperçus dans un dossier dédié `components/previews/` et ne garder que les 3 gabarits nécessaires (`Dashboard`, `FormView`, `Auth`) + coques, briques et données qu'ils importent ; les 89 maquettes non routées passent dans `docs/` (archive) ou sont supprimées.
4. **Étape C** : après chaque phase de service (H-Money, H-Food, H-Learning), réévaluer les gabarits restants.
**Tests de non-régression** : `vitest` 36/36 + `verify-routes` + rendu navigateur des 4 aperçus (captures avant/après identiques) + 0 violation axe sur les 4 aperçus.
**Condition de suppression** : votre validation et la preuve (test) qu'aucune route ne dépend plus des éléments supprimés.

## 2. D-10 — Routes techniques temporaires
| Route / fichier | Rôle | Dépendances | Utilisée par une fonction métier ? |
|---|---|---|---|
| `/` (`src/app/page.jsx`) | Page technique « fondation » avec lien vers `/m1-check` | Lien vers `/m1-check` | Non. Remplaçable par la redirection `/` de Vite (voir D-08) |
| `/m1-check` | Affiche `CompatCheck` (contrôles de compatibilité du socle) | `components/CompatCheck.jsx` (seul importeur) | Non |
| `/m2-check` | Index des routes migrées et lien vers le déclencheur d'erreur | `routes-manifest.js` | Non |
| `/m2-check/crash` | Provoque volontairement une erreur pour tester `error.jsx` / `global-error.jsx` | — | Non, mais **sert de test de la barrière d'erreur** |
| `/api/geo` (route serveur) | Équivalent Next du `api/geo.js` de Vite (pays selon l'en-tête Vercel) | — | **N'est plus appelée** par le port (appel supprimé) ; pas une route « technique » mais à réévaluer avec D-06 |
| Rewrites `/api/v1/*` (`next.config.mjs`) | Relais vers le backend (lecture seule en preview) | `API_ORIGIN` | Non temporaire : socle M1 |

Références à mettre à jour lors de la suppression : `tests/routes.test.js` (liste des pages techniques autorisées ; test « `/` et pages techniques identifiés comme temporaires »), `scripts/verify-routes.mjs` (`/m1-check/x`, `/m2-check/crash`), `docs/m2/*`, `docs/m3/*`, entrée `/` du manifeste (`kind: temporary`).
**Point d'attention** : `/m2-check/crash` est aujourd'hui le seul moyen de tester les barrières d'erreur (`error.jsx`, `global-error.jsx`). Avant suppression, remplacer ce test par un test unitaire (rendu de `error.jsx` avec une erreur simulée) pour ne pas perdre la couverture.
**Garantie « inaccessibles en production »** proposée : (1) suppression des fichiers ; (2) test automatique qui échoue si un dossier `m1-check` ou `m2-check` réapparaît dans `src/app` ; (3) contrôle de `verify-routes` : ces URL répondent 404.
**Régressions attendues** : aucune fonction métier ; seule la couverture de test d'erreur doit être déplacée.

## 3. D-04 — Cartes OpenStreetMap
| Constat | Détail |
|---|---|
| Où | `/app/transport`, `/app/colis` (composant `MapView`, Leaflet chargé côté client uniquement) |
| Chargement | Le conteneur Leaflet, les marqueurs et les lignes se créent sans erreur JavaScript |
| Tuiles | **9 requêtes de tuiles sur 9 échouent dans le sandbox** (réseau externe bloqué) : le fond de carte est vide ici. Le chargement réel des tuiles **n'a donc pas pu être vérifié** ; à contrôler sur un aperçu déployé ou sur votre poste |
| Isolation des erreurs | Les échecs sont des erreurs de chargement d'images (console), sans erreur JavaScript et sans effet sur le reste de la page ; mais **aucun événement `tileerror` n'est géré** |
| Affichage de remplacement | **Absent** : un fond vide s'affiche si les tuiles sont indisponibles |
| Autre | `/app/logement` n'utilise pas de carte Leaflet ; l'attribution Leaflet était insuffisamment contrastée : corrigée (0 violation axe) |
Travail proposé (étape 5 du plan) : écouter `tileerror` ; après N échecs consécutifs, afficher un fond de remplacement (aplat neutre, message « Fond de carte indisponible », marqueurs et lignes conservés) ; test avec blocage réseau simulé ; vérification manuelle avec le réseau réel.
