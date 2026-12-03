# HCOMPANY — Rapport de clôture M2 (Next.js)

Date : 3 décembre 2026 · Réf. : décision propriétaire « Clôture de M2 sous réserves et préparation de M3 » (D-M2-01 à D-M2-07)
Statut : **toutes les décisions ont été exécutées dans leur périmètre. M3 n'est pas lancée.** Aucune fusion, aucun déploiement de production.

## 1. Décisions exécutées

| Décision | Exécution | Preuve |
|---|---|---|
| **D-M2-01** Tests Vite / Next séparés | `vite.config.js` **non modifié**. Next : tests depuis `next-app/`. Vite : `npx vitest run --exclude "next-app/**"`. Consigne ajoutée au `README` de `next-app/`. | Tests Vite 139/139 (28 fichiers) ; `git diff` hors `next-app/` : vide |
| **D-M2-02** Draft PR M2 | Ouverte : source `nextjs-m2-routes-layouts` → destination `nextjs-m1-foundation`, titre « Draft: Hcompany — Next.js M2 Routes and Layouts ». PR M1 séparée, toujours Draft. | PR #33 (draft), PR #32 (draft) |
| **D-M2-03** Revue des accès | Les 94 pages revues ; matrice produite. Aucune garde ni session implémentée. | `HCOMPANY_NEXTJS_ACCESS_MATRIX.md` |
| **D-M2-04** Route `/` | Aucune logique nouvelle : `RootGate` reste dans Vite ; dans Next, `/` reste la page technique M1 **temporaire**. À réexaminer après validation de la matrice. | `routes-manifest.js` (type `temporary`) |
| **D-M2-05** Redirections 307 | Conservées ; un test échoue si une redirection devient permanente. | `tests/routes.test.js`, `verify-routes.mjs` |
| **D-M2-06** Audit des vulnérabilités | 3 vulnérabilités auditées et corrigées par mise à jour mineure de `vite` et `vitest` (devDependencies). Production non touchée. | `HCOMPANY_NEXTJS_DEPENDENCY_AUDIT.md` |
| **D-M2-07** Métadonnées | Matrice des 94 pages produite, soumise pour validation ; rien n'est appliqué au code. | `HCOMPANY_NEXTJS_METADATA_MATRIX.md` |

## 2. Décisions non exécutées ou partiellement exécutées

- **Application des classifications d'accès** : volontairement **non appliquée** au manifeste (`access` inchangé) tant que le propriétaire n'a pas validé la matrice. Les 2 corrections proposées et les 9 points incertains sont dans la matrice.
- **Application des métadonnées** : non appliquée (soumission préalable exigée).
- **Audit des vulnérabilités** : le texte intégral des avis GitHub n'était pas accessible depuis la session ; l'exposition est évaluée d'après les titres, plages et scores d'`npm audit` et d'après l'usage réel des outils (voir l'audit). Action possible du propriétaire : relire les 7 identifiants GHSA cités.

## 3. Branches et commits

| Élément | Valeur |
|---|---|
| Branche M2 | `nextjs-m2-routes-layouts` |
| Commit M2 initial | `232ee39` |
| Commit de clôture | `7cf625e` (+ un commit de documentation contenant ce rapport finalisé) |
| Branche M1 | `nextjs-m1-foundation` (inchangée) |
| `main` | non touchée |

## 4. Liens des Draft PR

- PR M1 : https://github.com/happy9ph/Hcompany/pull/32 — `nextjs-m1-foundation` → `main` — **Draft**
- PR M2 : https://github.com/happy9ph/Hcompany/pull/33 — `nextjs-m2-routes-layouts` → `nextjs-m1-foundation` — **Draft**

Aucune fusion n'a été faite.

## 4bis. Contenu du commit de clôture

`next-app/package.json` et `package-lock.json` (vite 6.4.6, vitest 5.1.2 et leurs transitives de test) ; `routes-manifest.js` (source de `/restaurant/commandes/:code` renseignée : `pages/resto/MyOrders.jsx`) ; `README.md` ; les quatre documents dans `next-app/docs/m2/`.

## 5. Résultats des tests (après mise à jour des dépendances)

| Contrôle | Résultat |
|---|---|
| `npm ci` (sans option) | OK, **0 vulnérabilité** |
| Tests Next | **29/29** (4 fichiers) |
| `next build` | OK, 100 routes, 0 avertissement |
| `verify:routes` (770 contrôles HTTP, sans `API_ORIGIN`) | **770 OK, 0 échec** |
| Navigateur (97 pages, build de production) | **0 erreur console, 0 erreur de page, 0 requête `/api`, 0 requête externe**, 5/5 redirections (ancres conservées) |
| Tests Vite (`--exclude "next-app/**"`) | **139/139**, 28 fichiers |
| Fichiers hors `next-app/` modifiés | **0** |

Preuves Vercel du nouveau commit : voir §11.

## 6. Classifications d'accès : validées ou incertaines

Sur 94 pages : **83 confirmées**, **2 modifiées**, **9 incertaines** (détail et justification page par page dans la matrice).

| Classe | M2 (provisoire) | Proposée |
|---|---|---|
| public | 47 | 45 |
| privé | 44 | 45 |
| partenaire | 1 | 2 |
| agent | 1 | 1 |
| administrateur | 1 | 1 |

**Modifiées** (erreur de M2) : `/transport/colis/:id` et `/restaurant/commandes/:code` (public → privé, garde `*AuthGate` dans Vite).

**Incertaines — décision du propriétaire requise :**
1. `/formations/inscription` — **conflit** : Vite impose la connexion, le backend accepte l'inscription sans compte.
2. `/money` et `/app/money` — page consultable sans compte, actions protégées (`requireAuth`) ?
3. `/money/agent` — sens de « agent » non établi.
4. `/paiement/:offerId` — réservé aux partenaires approuvés ou à tout utilisateur connecté ?
5. `/restaurant/panier` — consultation du panier sans compte ?
6. `/shopping/suivi` — suivi par code : protection suffisante côté backend ?
7. `/shopping/agence` — rôle fonctionnel exact.
8. `/formations/:id/regarder/:lessonId` — leçons d'aperçu publiques ?

Points confirmés utiles à M3 : `/dashboard` exige un dossier partenaire **approuvé** (pas seulement `role=partner`) ; `/agent` accepte aussi les administrateurs ; `/admin` exige en plus le jeton de confirmation ; beaucoup de pages publiques protègent seulement l'**action**.

## 7. Vulnérabilités

3 trouvées (1 haute, 2 modérées), toutes dans l'outillage de test, **0 en production**. Corrigées : `vite` 6.4.3 → 6.4.6, `vitest` 5.0.0 → 5.1.2 (avec `@vitest/mocker`). **0 restante.** Aucune dépendance de production modifiée, aucune mise à jour majeure du produit. Détail : `HCOMPANY_NEXTJS_DEPENDENCY_AUDIT.md`.

## 8. Matrices

- Accès : `HCOMPANY_NEXTJS_ACCESS_MATRIX.md` (94 pages : classification actuelle/proposée, rôle, justification frontend et backend, données sensibles, risque, décision).
- Métadonnées : `HCOMPANY_NEXTJS_METADATA_MATRIX.md` — **58** pages avec titre et description Vite existants, **34** avec titre seulement, **2** sans rien (`/infos`, `/oauth-callback`). Constats : Vite n'a ni image de partage, ni `robots.txt`, ni sitemap ; 36 routes n'ont pas de clé de métadonnées et affichent le repli « Page introuvable » ; la stratégie de langue (cookie, préfixe d'URL) conditionne les métadonnées serveur.

## 9. Problèmes connus

- Les règles d'accès restent **non approuvées** ; le manifeste conserve les valeurs provisoires de M2.
- La correspondance appels frontend ↔ endpoints backend est indicative (alias, composants partagés, collisions de chemins) ; les décisions reposent surtout sur les gardes frontend.
- Les contrôles internes aux handlers backend (module partenaire, propriété d'un objet) ne sont pas visibles dans l'analyse.
- Aucun test avec une vraie session ni un vrai backend de test (interdit à ce stade). Un backend de test sera nécessaire avant les vérifications réelles d'authentification et d'upload.
- Défauts préexistants de Vite relevés : métadonnées de repli trompeuses (36 routes), canonical avec requête, pas d'image Open Graph.
- Les pages techniques `/`, `/m1-check`, `/m2-check`, `/m2-check/crash` et les sondes M1 sont **temporaires** et à supprimer avant la production.
- Redirections 307 : le passage à 308 sera étudié avant la production.
- La page 404 racine s'affiche sans coque.

## 10. Captures et preuves utiles

Captures de M2 déjà transmises (`app-private.png`, `error.png`) : route protégée sans contenu, page d'erreur. Journaux de build, de contrôle des routes et du navigateur conservés dans la session. Les quatre documents sont versionnés dans la branche M2 (`next-app/docs/m2/`).

## 11. Vérification Vercel du commit de clôture

Commit `7cf625e` (branche `nextjs-m2-routes-layouts`), vérifié le 3 décembre 2026 :

| Projet | Déploiement | État |
|---|---|---|
| `hcompany-next-preview` | `dpl_8dFA2GszvZnqJcy9HWFBqS7ePNHf` | **READY** |
| `hcompany` (Vite, production) | `dpl_i3rmPNt4rtiMshfPMKEMGrdDJS8Y` | **CANCELED** (ignored-build-step, comme prévu) |

Le commit de ce rapport (documentation seule) déclenchera lui-même un nouveau build de la preview ; le build Vite y sera de nouveau annulé. Aucune action sur la production, aucune fusion.

## 12. Recommandations et prérequis pour M3

M3 **reste bloquée** jusqu'à votre validation distincte. Avant de l'autoriser :

1. Examiner la matrice des accès et trancher les **9 points incertains** (en priorité `/formations/inscription` et `/money`).
2. Examiner la matrice des métadonnées et fournir les titres/descriptions manquants, l'image de partage, et la **stratégie de langue** (nécessaire pour le provider Langue de M3).
3. Valider le traitement des vulnérabilités (§7).
4. Décider du comportement final de `/` (`RootGate`).
5. Prévoir un **backend de test** avant toute vérification réelle de connexion, rafraîchissement, OAuth ou upload.
6. Confirmer que M3 ne démarrera qu'après ces points, avec le même cadre (pas de fusion, pas de production).

Une fois ces points levés, M3 (providers Langue, Région, Toast, Progress, Utilisateur, Panier) pourra brancher la session réelle sur `canAccess` et rendre les gardes vérifiables.
