# M3 Phase 1 — Rapport d'exécution des étapes 1 et 2 (4 décembre 2026)

Autorisation du propriétaire du 4 décembre (étapes 1 et 2 uniquement). Branche `nextjs-m3-ux-ui`, PR #34 : statut non modifié (Draft). Les étapes 3 à 10 ne sont **pas** commencées.

## 1. Commits (distincts et identifiables)
| Commit | Contenu |
|---|---|
| `bbbf36a` | **Étape 1** — garde-fous |
| `203d4a5` | **Étape 2** — aperçus |

## 2. Fichiers modifiés (7 fichiers, aucun supprimé)
| Fichier | Étape | Nature |
|---|---|---|
| `scripts/verify-hydration.mjs` | 1 | Nouveau : charge chaque route 3 fois en français puis 3 fois en anglais et échoue sur toute erreur de console ou d'hydratation |
| `tests/guardrails.test.js` | 1 | Nouveau (7 tests) : seules les 4 routes d'aperçu importent `PageRenderer` ; le code porté n'importe rien du générique ; `page-specs.js` n'est lu que par `PageRenderer` ; routes temporaires identifiées (test de non-réapparition prêt, désactivé) ; aucun accès réseau dans le port |
| `tests/port-divergences.test.js` + `docs/m3/PORT_DIVERGENCES.md` | 1 | Nouveau : registre des divergences port ↔ Vite (7 fichiers modifiés, 5 ajoutés) et test qui échoue si une divergence n'y figure pas |
| `scripts/verify-previews.mjs` | 2 | Nouveau : contrôle navigateur des 4 aperçus |
| `tests/previews.test.js` | 2 | Nouveau (3 tests) : mentions et rattachement au rendu d'aperçu |
| `src/components/templates/Auth.jsx` | 2 | **Seule modification de code applicatif** : 3 libellés (« Aperçu de conception — données fictives ») |

Non touchés : protections d'accès, `routes-manifest.js`, routes, composants (aucune suppression), Vite, backend, données de production, règles financières.

## 3. Tests exécutés et résultats
| Contrôle | Résultat |
|---|---|
| `vitest` (suite complète) | **49 / 49** (36 existants + 13 nouveaux), 8 fichiers |
| `verify-hydration` : 95 routes × 2 langues × 3 chargements | **570 chargements, 0 erreur de console ni d'hydratation** (relancé après l'étape 2) |
| `verify-previews` : 4 aperçus × 2 largeurs (1280, 390 px) | **56 / 56** : mention « Aperçu de conception » et « données fictives » présentes ; 0 requête applicative ; 0 écriture ; 0 stockage ; 0 jeton en cookie ; jeton factice dans l'URL ni lu ni affiché |
| `verify-routes` | **590 / 590** |
| Accessibilité (axe) sur les 4 aperçus | 0 violation |

Preuves que les contrôles détectent bien : une requête `POST /api/…` injectée est signalée par `verify-previews` ; une réponse HTTP 404 est signalée par `verify-hydration` (non tolérée).

## 4. Étape 2 en détail
- `/dashboard` et `/settings` affichaient déjà « Aperçu de conception » + « Données fictives. » (bandeau de `PageRenderer`) : **vérifié, inchangé**.
- `/nouveau-mot-de-passe` et `/oauth-callback` affichaient « Aperçu de conception : … » sans la mention des données fictives (conflit C-7 du plan) : **complété**. Aucun parcours fonctionnel ajouté.
- Interactions simulées (saisie dans tous les champs, clic sur tous les boutons de la zone principale) : aucun envoi, aucun changement d'état. Les valeurs et le jeton utilisés sont des textes factices.

## 5. Écarts au plan, blocages et problèmes restants
1. **Étape 2, écart d'interprétation** : le plan prévoit « ajouter les mentions » ; l'autorisation dit « vérifier les mentions ». J'ai ajouté la mention manquante sur 2 aperçus (3 libellés) : changement minimal, séparé dans son commit `203d4a5`, facile à annuler.
2. **Tuiles OpenStreetMap** : dans le sandbox, leurs requêtes échouent (réseau externe bloqué). `verify-hydration` ne tolère que ces échecs réseau, et uniquement s'ils sont les seuls échecs de la page. Le chargement réel des tuiles reste à vérifier hors sandbox (D-04, étape 5).
3. **Préchargement Next** : `verify-previews` accepte les requêtes GET de préchargement/navigation de Next (en-tête `rsc`) vers les pages du site, qui ne transportent ni donnée ni écriture.
4. **Playwright** n'est pas une dépendance du projet : les deux scripts exigent Playwright + Chromium sur la machine qui les lance. Je n'ai pas modifié `package.json` ; à décider si vous voulez des scripts `npm run verify:*`.
5. **Non couverts** : le comportement avec une vraie session (interdit), les pages privées autres que les 4 aperçus (D-07/D-08, en attente de votre validation), l'accès réel aux tuiles.
6. **Hook de dépôt** : le message « commits non poussés, pas de branche distante » était faux à chaque fois (branche présente et à jour) ; sans effet sur le travail.
7. Un test de non-réapparition des routes temporaires est **prêt mais désactivé** (`TEMP_ROUTES_REMOVED = false`) : il s'active à l'étape 9, après votre autorisation de suppression.

## 6. Suite
Étapes 3 à 10 : en attente de validations distinctes (voir `M3_PHASE1_EXECUTION_PLAN.md` §3). Aucun merge, aucun déploiement.
