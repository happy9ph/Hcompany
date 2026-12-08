# HCOMPANY — Mission M-2 / M-3 : isolation du socle Next.js

- Dépôt : `happy9ph/Hcompany`, branche `m2-a-transversal`
- HEAD de départ : `888031b82b2a5f942df16554168c2d3e73c4fd23`
- **Commit produit : `bd37a4fa1a092f578cc5242c8842ac6e8544dea7`**, poussé sur `origin/m2-a-transversal`
- Date : 6 décembre 2026, 22:25–22:55 UTC (7 décembre, 00:25–00:55, heure de Lusaka)
- Autorisation : mission M-2 / M-3 du propriétaire (6 déc. 2026, 22:25 UTC), limitée aux deux corrections ci-dessous.
- Origine : constats M-2 et M-3 de `HCOMPANY_PR36_FINAL_AUDIT.md`.

## 1. Résultat

| Critère du propriétaire | Résultat |
|---|---|
| CSS de production identique à `main` | **Oui.** `index-CmFGZ97k.css`, même SHA-256. |
| JS de production identique à `main` | **Oui.** Tout `dist/` est identique octet pour octet (298 fichiers), noms de fichiers compris. |
| Aucun changement fonctionnel du frontend Vite | **Oui.** Artefact de build identique ; aucun composant, route, traduction, API ni dépendance touché. |
| Tests Vite 145/145 | **Oui sur l'arbre fusionné avec `main`** : 28 fichiers, 145/145, 3 exécutions sur 3. **Sur la branche seule : 139 tests**, car la branche porte l'ancienne version de `src/i18n/chatbotEngine.test.js` (constat N-15 de l'audit). La fusion conserve la version de `main`. Voir §5 pour un test instable préexistant. |
| Aucun test `next-app/` ramassé à la racine | **Oui.** 0 occurrence de `next-app` dans la sortie Vitest (branche et arbre fusionné). |

**Aucun critère en échec.** Deux points sont à connaître : l'écart 139/145 propre à la branche (§1) et un test Vite instable préexistant (§5).

## 2. Fichiers modifiés (commit `bd37a4f`, 2 fichiers, +5/−0)

```diff
--- a/src/index.css
+++ b/src/index.css
@@ -1,4 +1,6 @@
 @import "tailwindcss";
+/* Le socle Next.js (next-app/) a sa propre configuration Tailwind : exclu de l'analyse des sources du frontend Vite. */
+@source not "../next-app";

--- a/vite.config.js
+++ b/vite.config.js
@@ -1,4 +1,5 @@
 import { defineConfig } from "vite";
+import { configDefaults } from "vitest/config";
 import react from "@vitejs/plugin-react";
@@ -11,5 +12,7 @@
     setupFiles: "./src/test/setup.js",
+    // Les tests du socle Next.js (next-app/) s'exécutent dans next-app/ avec leur propre configuration.
+    exclude: [...configDefaults.exclude, "next-app/**"],
   },
```

Vérifications préalables :
- **Tailwind** installé : 4.3.3 (lockfile racine). La directive `@source not "<chemin>"` est reconnue par le compilateur installé : le code de `tailwindcss/dist` traite les motifs `negated` de `@source`. Le chemin est relatif au fichier CSS : `src/index.css` → `../next-app` désigne bien `next-app/` à la racine.
- **Vitest** installé : 5.0.0. `configDefaults` est exporté par `vitest/config` (`dist/config.d.ts`). La configuration actuelle importait `defineConfig` depuis `vite`, d'où l'ajout d'un import distinct. `exclude` reprend les exclusions par défaut (`node_modules`, `dist`…), puis ajoute `next-app/**`.
- Effet de bord : `vite build` charge désormais aussi `vitest/config` en lisant `vite.config.js`. `vitest` est une devDependency déjà présente, installée par `npm ci` (Dockerfile) et par l'installation Vercel. Le build Vercel Preview de `bd37a4f` est `READY` (§4).

## 3. Commandes exécutées et résultats

Arbres testés, extraits par `git archive` hors du dépôt :
- `main` = `origin/main` (`fe5247c`) ;
- `fixed` = `888031b` + correctifs (contenu identique au commit `bd37a4f`, vérifié par `cmp` sur les 2 fichiers) ;
- `merge+fix` = arbre de `git merge-tree --write-tree origin/main origin/m2-a-transversal` + correctifs ;
- `orig` = `888031b` sans correctif (témoin).

Environnement : Node 22.23.5, npm 10.9.9.

| # | Vérification obligatoire | Commande | Résultat |
|---|---|---|---|
| 1 | `npm ci` racine | `npm ci --no-audit` (`fixed`) | exit 0 |
| 2 | `npm test` racine | `npm test` (`fixed`) | 28 fichiers, **139/139** sur 3 des 4 exécutions ; 1 exécution avec 1 échec intermittent (§5) |
| 2b | idem, arbre fusionné | `npx vitest run` (`merge+fix`) | 28 fichiers, **145/145**, 3/3 exécutions |
| 3 | build Vite | `npm run build` (`fixed`), `npx vite build` (`merge+fix`) | exit 0 ; `dist/` identique à `main` (§4) |
| 4 | `npm ci` dans `next-app/` | `npm ci` | exit 0 |
| 5 | `npm test` dans `next-app/` | `npm test` | 12 fichiers, **190/190** (branche) ; 190/190 aussi dans `merge+fix/next-app` |
| 6 | build `next-app/` | `NEXT_TELEMETRY_DISABLED=1 npm run build` | exit 0 |
| 7 | `port-divergences` | `npx vitest run tests/port-divergences.test.js` | **3/3** sur la branche et sur `merge+fix`. Le port ne contient aucun `.css` : `src/index.css` n'entre pas dans le garde-fou. |
| 8 | Aucun fichier fonctionnel Vite modifié | `git show --stat bd37a4f` | `src/index.css` (2 lignes, directive de configuration Tailwind) et `vite.config.js` (3 lignes, configuration de test), rien d'autre |
| 9 | Diff complet avant commit | `git diff` puis `git status --short` | le diff du §2, seul contenu du commit. Le rapport d'audit non commité reste non suivi. |

## 4. Comparaison des artefacts Vite

`find dist -type f | sort | xargs sha256sum`, comparé avec `diff` :

| Comparaison | Résultat |
|---|---|
| `main` vs `fixed` | **IDENTIQUE** (298 fichiers) |
| `main` vs `merge+fix` | **IDENTIQUE** (298 fichiers) |
| CSS principal | `index-CmFGZ97k.css`, 157 102 octets, SHA-256 `c5459a6d…5c5647`, identique dans les 3 arbres (avant correctif : `index-g2L1wju1.css`, 162 141 octets) |
| `index.html` | SHA-256 `008ca3fa…3c29da`, identique dans les 3 arbres |

Le delta de 68 classes constaté par l'audit (M-2) a disparu.

## 5. Test Vite instable (préexistant, non corrigé)

`src/test/restoProposals.test.jsx` › « client : refuse avec un message » a échoué **1 fois sur 4** exécutions complètes de `fixed` (bouton « Refuser » introuvable). Contrôles :
- seul, 3/3 réussis sur `fixed` comme sur `orig` ;
- sur **`orig` (sans correctif, `next-app/` retiré)**, la suite complète a aussi échoué **1 fois sur 5** sur ce même test ;
- sur `main` (5 exécutions) et `merge+fix` (3 exécutions), aucun échec n'a été observé. Ce petit échantillon ne prouve pas que `main` en soit exempt.

Conclusion : instabilité de chronologie **préexistante**, sans lien avec les deux correctifs (qui ne touchent pas ce code). **Non corrigée**, car hors du périmètre autorisé. Recommandation : mission séparée si le propriétaire le souhaite.

## 6. État après push (constaté)

- `origin/m2-a-transversal` = `bd37a4f`. PR #36 : tête `bd37a4f`, **toujours Draft**, `mergeable_state: clean`.
- CI : run `pull_request` **47710888485** = `success` sur `bd37a4f`. **Aucun run `push`** : le filtre de chemins du workflow (`next-app/**`, workflow) ne couvre pas `src/` ni `vite.config.js`. Constat N-8/N-9 de l'audit, workflow non modifié.
- Vercel : `hcompany` → déploiement `dpl_F7grr8RVmUpXvR4NnZvsZ5XLfkDm`, `READY`, `target: null` (Preview). `hcompany-next-preview` → `CANCELED` (Ignored Build Step). **Aucun déploiement de production.**

## 7. Hors périmètre, non fait

Aucune modification des composants, routes, traductions, API, authentification, backend, dépendances, CI ou paramètres Vercel. Aucune fusion, aucun déploiement, PR #36 laissée en Draft. Conditions M-1 et M-4 de l'audit (réglages Vercel) **toujours ouvertes**. Ce rapport et `HCOMPANY_PR36_FINAL_AUDIT.md` ne sont **pas commités** : il faut l'approbation du propriétaire pour les ajouter.
