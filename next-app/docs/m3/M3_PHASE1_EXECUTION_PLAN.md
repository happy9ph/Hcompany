# M3 Phase 1 — Plan d'exécution pour fermer la phase, et conflits décisions ↔ implémentation

4 décembre 2026. **Plan à valider : aucune étape n'est exécutée.** Aucun merge, aucun déploiement, H-Money non démarré. Chaque étape = un commit sur `nextjs-m3-ux-ui` (branche dédiée par changement structurant si vous le préférez), poussé, PR #34 mise à jour en Draft.

## 1. Conflits et points de friction entre les décisions et l'implémentation
| # | Décisions | Conflit / risque | Proposition (à valider) |
|---|---|---|---|
| C-1 | D-06 ↔ cookies | Le choix « essentiels seulement » **supprime** le cookie `hc_lang` : le serveur n'a alors aucune référence. Lecture serveur d'un cookie de préférence avant tout choix du visiteur : à confirmer côté vie privée | Référence = `hc_lang` ; **repli** = en-tête `Accept-Language` (fr/en), sinon `fr`. Aucun nouveau cookie |
| C-2 | D-06 ↔ performance | Lire un cookie côté serveur rend les routes concernées **dynamiques** (pas de pré-rendu statique ni de cache CDN partagé) | Limiter aux routes qui en ont besoin ; mesurer l'effet (TTFB) à l'étape 3 ; alternative : variantes de cache par langue |
| C-3 | D-06 / D-02 ↔ D-01 | Le portage en anglais repose sur une **auto-traduction qui modifie le DOM** : c'est la cause des erreurs d'hydratation #418 observées. Rendre l'anglais côté serveur peut les réintroduire | Lancer l'auto-traduction seulement après hydratation ; critère d'acceptation : 0 erreur sur 3 chargements consécutifs en FR et en EN ; sinon retour au rendu client pour la page |
| C-4 | D-02 ↔ fidélité à Vite | Le contenu de l'accueil est masqué par l'écran d'intro et des squelettes (`fontsReady`, `minTimeElapsed`) : un rendu serveur exige de **modifier la copie portée** de l'accueil (Vite reste intact) | Afficher le contenu au rendu serveur, intro en surcouche qui se retire ; comparaison visuelle avec Vite avant/après |
| C-5 | D-03 ↔ fidélité | Corriger l'accessibilité modifie des fichiers de `src/port/` (copies de Vite) : l'écart avec Vite grandit | Tenir un registre `PORT_DIVERGENCES.md` (fichier, raison, décision) ; Vite non touché |
| C-6 | D-07 ↔ comportement de Vite | D-07 demande une invitation à se connecter sur les pages privées ; **au moins 7 pages classées privées affichent un contenu sans invitation** (`/money`, `/app/money`, `/restaurant/panier`, `/shopping/commande`, `/shopping/vendre`, `/bienvenue`, `/demande-partenariat`) parce que Vite se comporte ainsi | Ne rien changer avant validation de D-08 (voir `M3_PHASE1_ACCESS_INVENTORY.md`) ; ces pages n'exposent aucune donnée privée (API neutralisée) |
| C-7 | D-07 ↔ libellés | `/nouveau-mot-de-passe` et `/oauth-callback` affichent « Aperçu de conception : … » sans la mention « données fictives » | Ajouter « — données fictives » (formulation équivalente déjà prévue) |
| C-8 | D-04 ↔ environnement | Impossible de vérifier le **chargement réel des tuiles** depuis le sandbox (réseau externe bloqué) | Vérifier le repli par blocage simulé ; faire contrôler l'affichage réel sur un aperçu déployé ou sur votre poste |
| C-9 | D-05 ↔ état du dépôt | `hero.jpg`, `interpretation.jpg`, `partners.jpg` sont déjà dans `public/images/` et affichées sur l'accueil (aperçu) alors que leur licence n'est pas vérifiée. Au-delà de la licence, `hero.jpg` montre des **personnes identifiables** (autorisation de droit à l'image à vérifier) | Garder en aperçu ; ajouter une **barrière de mise en production** : liste de contrôle bloquante tant que ces fichiers ne sont pas validés ou remplacés |
| C-10 | D-09 ↔ D-07 | Supprimer le système générique supprimerait les 4 aperçus que D-07 maintient | Suppression partielle seulement (voir audit §1.4) ; jamais avant validation |
| C-11 | D-10 ↔ tests | `/m2-check/crash` est l'unique test des barrières d'erreur | Remplacer par un test unitaire avant la suppression |
| C-12 | D-08 ↔ D-07 | Rendre `/money` et `/restaurant/panier` publiques change des protections ; interdit avant validation | Attendre votre décision (étape 8) |

## 2. Plan d'exécution ordonné
Ordre choisi pour réduire le risque : d'abord les filets de sécurité, puis les corrections visibles, les suppressions en dernier.

| Étape | Contenu | Critères d'acceptation | Tests |
|---|---|---|---|
| **0** | Validation de ce plan et des conflits par le propriétaire | Réponse écrite aux points §3 | — |
| **1** Filets de sécurité | (a) script `verify-hydration` : charge chaque route 3 fois en FR puis en EN, échoue sur toute erreur de console ; (b) test « seules 4 routes importent `PageRenderer` » ; (c) registre `PORT_DIVERGENCES.md` ; (d) test de non-réapparition des routes `m1-check`/`m2-check` (désactivé tant qu'elles existent) | Référence mesurée : 0 erreur de console sur un passage des 94 routes ; la base ×3 FR/EN est établie par ce script ; tests verts | `vitest`, `verify-hydration`, `verify-routes` |
| **2** Aperçus (D-07) | Mentions « données fictives » sur les 2 aperçus restants ; relevé automatique que les 4 aperçus n'émettent aucune requête réseau applicative | Mention visible sur les 4 ; 0 requête vers `/api` ; captures avant/après | `vitest`, test navigateur « 0 requête », axe sur les 4 |
| **3** Langue (D-06) | Lecture serveur de `hc_lang` + repli `Accept-Language` ; `<html lang>` dynamique ; langue initiale transmise au fournisseur ; auto-traduction après hydratation | Aucune bascule de langue visible : la langue au premier octet = langue au rendu final ; 0 erreur d'hydratation ×3 FR/EN sur les 94 routes ; cas « aucun cookie » et « essentiels seulement » couverts ; TTFB mesuré | `verify-hydration`, test « langue au premier rendu » (HTML initial), mise à jour de l'assertion `lang=fr` dans `verify-routes`, `vitest` |
| **4** SSR accueil puis pages publiques (D-02) | Accueil : contenu au rendu serveur, intro en surcouche, métadonnées FR. Puis, une page à la fois : services, partenaires, formations, légales | HTML initial avec `<h1>` et le contenu principal ; 0 erreur d'hydratation ×3 ; rendu identique à Vite (captures) ; pas de régression de performance (poids JS, FCP mesurés avant/après) ; si une page ne passe pas, elle **reste en rendu client** | `verify-hydration`, comparaison de captures, mesures `perf`, `vitest` |
| **5** Cartes (D-04) | Écoute de `tileerror`, fond de remplacement après échecs répétés, marqueurs conservés, aucune propagation d'erreur | Avec réseau bloqué : fond de remplacement affiché, reste de la page utilisable, 0 erreur JavaScript ; avec réseau réel (vérification propriétaire/aperçu) : tuiles affichées | Test navigateur avec blocage des tuiles, `vitest`, vérification manuelle |
| **6** Accessibilité (D-03) | Par module, dans l'ordre : coque `/app` et Money (A11Y-03), Formations (04, 05, 06), Shopping, Restaurant, Logement, Transport, Tourisme, Partenaires, légales, puis le reste de A11Y-01 | Par module : 0 violation axe (clair + sombre), 0 écart visuel sur captures, tests verts ; suivi `A11Y_DEFECTS_TRACKER.md` mis à jour | axe, comparaison de captures, `vitest`, `verify-routes` |
| **7** Images (D-05) | Aucune image ajoutée sans licence vérifiée ; barrière de mise en production (`PHOTOS.md`) ; intégration des fichiers que vous fournissez ou d'une banque rendue accessible | Chaque image : source, auteur, licence, date dans le registre ; ≤ 150 Ko ; `alt` | Test : toute clé de `photos.js` figure dans le registre |
| **8** Accès (D-08) | **Seulement après votre validation** de l'inventaire : mise à jour de `routes-manifest.js`, des gardes et des tests | Classification appliquée = classification validée, route par route ; aucune autre protection modifiée | `vitest`, `verify-routes`, test navigateur sans session |
| **9** Nettoyage (D-09, D-10) | **Seulement après validation** : remplacer le test d'erreur, supprimer `/m1-check`, `/m2-check*`, `/` technique (remplacée par la redirection validée), `AppShellPlaceholder` ; suppression partielle du générique (étapes A–B de l'audit) | Aucune route ne dépend d'un élément supprimé (test) ; routes temporaires en 404 ; aperçus identiques | `vitest`, `verify-routes`, captures des 4 aperçus |
| **10** Clôture | Rapport final : tests, réserves, limites ; recommandation de clôture | **Approbation explicite du propriétaire** ; aucune clôture automatique | Suite complète |

Tests transverses à chaque étape : `vitest` (36 actuellement), `verify-routes` (590 vérifications actuellement), chargement navigateur des 94 routes, 0 débordement horizontal (3 largeurs).

## 3. Décisions / autorisations nécessaires de votre part
1. **Valider le plan et l'ordre** (étape 0) ; dire si vous voulez une branche/PR par étape ou tout sur `nextjs-m3-ux-ui`.
2. **Autoriser l'exécution des étapes 1 à 7** (elles ne touchent ni protections, ni suppressions, ni backend).
3. **Langue (C-1)** : accepter le repli `Accept-Language` puis `fr` quand le cookie est absent.
4. **Étape 8** : valider ou modifier chaque classification de l'inventaire D-08 (dont `/`).
5. **Étape 9** : autoriser les suppressions listées (routes temporaires, `AppShellPlaceholder`, suppression partielle du générique).
6. **Images** : fournir des fichiers à licence vérifiée ou un moyen d'accès à une banque ; décider du sort de `hero.jpg` (droit à l'image).
7. **Vérification des cartes** : confirmer qui contrôle l'affichage réel des tuiles (vous ou un aperçu déployé).

## 4. Ce que ce plan n'inclut pas
H-Money, H-Food, H-Learning (phases suivantes, après approbation explicite) ; toute fusion de PR ; tout déploiement ; toute modification de Vite, du backend de production ou des règles financières.
