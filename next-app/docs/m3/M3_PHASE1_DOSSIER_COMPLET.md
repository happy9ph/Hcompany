# HCOMPANY — M3 Phase 1 : dossier complet (4 décembre 2026)

Regroupe les six documents livrés. Chaque partie est reproduite telle quelle ; ses titres sont descendus d'un niveau.

## Sommaire
1. Plan d'exécution et conflits (`M3_PHASE1_EXECUTION_PLAN.md`)
2. Décisions du propriétaire et annexe de statut (`M3_PHASE1_OWNER_DECISIONS.md`)
3. Rapport de clôture M3 Phase 1 (v3) (`M3_PHASE1_REPORT.md`)
4. Inventaire des classifications d'accès (D-08) (`M3_PHASE1_ACCESS_INVENTORY.md`)
5. Audits D-04, D-09, D-10 (`M3_PHASE1_AUDITS.md`)
6. Suivi des défauts d'accessibilité (D-03) (`A11Y_DEFECTS_TRACKER.md`)

---

<!-- Partie 1 : M3_PHASE1_EXECUTION_PLAN.md -->
## M3 Phase 1 — Plan d'exécution pour fermer la phase, et conflits décisions ↔ implémentation

4 décembre 2026. **Plan à valider : aucune étape n'est exécutée.** Aucun merge, aucun déploiement, H-Money non démarré. Chaque étape = un commit sur `nextjs-m3-ux-ui` (branche dédiée par changement structurant si vous le préférez), poussé, PR #34 mise à jour en Draft.

### 1. Conflits et points de friction entre les décisions et l'implémentation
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

### 2. Plan d'exécution ordonné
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

### 3. Décisions / autorisations nécessaires de votre part
1. **Valider le plan et l'ordre** (étape 0) ; dire si vous voulez une branche/PR par étape ou tout sur `nextjs-m3-ux-ui`.
2. **Autoriser l'exécution des étapes 1 à 7** (elles ne touchent ni protections, ni suppressions, ni backend).
3. **Langue (C-1)** : accepter le repli `Accept-Language` puis `fr` quand le cookie est absent.
4. **Étape 8** : valider ou modifier chaque classification de l'inventaire D-08 (dont `/`).
5. **Étape 9** : autoriser les suppressions listées (routes temporaires, `AppShellPlaceholder`, suppression partielle du générique).
6. **Images** : fournir des fichiers à licence vérifiée ou un moyen d'accès à une banque ; décider du sort de `hero.jpg` (droit à l'image).
7. **Vérification des cartes** : confirmer qui contrôle l'affichage réel des tuiles (vous ou un aperçu déployé).

### 4. Ce que ce plan n'inclut pas
H-Money, H-Food, H-Learning (phases suivantes, après approbation explicite) ; toute fusion de PR ; tout déploiement ; toute modification de Vite, du backend de production ou des règles financières.

---

<!-- Partie 2 : M3_PHASE1_OWNER_DECISIONS.md -->
## M3 — Décisions officielles du propriétaire
### Phase 1 — Hcompany Next.js Migration

**Date :** 4 décembre 2026  
**Statut :** DÉCISIONS VALIDÉES PAR LE PROPRIÉTAIRE  
**Référence :** `M3_PHASE1_OWNER_DECISIONS.md`

---

### 1. Objet du document

Ce document formalise les décisions du propriétaire concernant la Phase 1 de la mission M3.

Il constitue la référence obligatoire pour la suite du travail de Claude sur la migration progressive de Hcompany de Vite vers Next.js.

Claude doit respecter ces décisions sans les interpréter comme une autorisation générale de modifier le périmètre du projet.

### 2. Décisions officiellement validées

#### D-01 — Architecture de rendu

**Décision : OPTION A APPROUVÉE.**

Conserver temporairement le rendu côté client (Client-Side Rendering), puis améliorer progressivement le rendu côté serveur (Server-Side Rendering).

Objectif : éviter les régressions d'hydratation déjà rencontrées pendant le portage des composants Vite.

#### D-02 — Priorité du SSR

Le traitement progressif du SSR commencera par :

1. La page d'accueil : rendre le contenu principal disponible côté serveur.
2. La gestion de la langue : garantir la cohérence linguistique dès le premier affichage.

L'amélioration sera ensuite étendue progressivement aux autres pages publiques.

#### D-03 — Accessibilité

Les défauts d'accessibilité hérités de Vite doivent être corrigés progressivement, module par module.

Cela comprend notamment :
- Les contrastes insuffisants.
- Les problèmes de repères principaux (`main`).
- Les doublons de repères principaux.
- Les problèmes de hiérarchie des titres.

Les corrections ne doivent pas provoquer de régression fonctionnelle ou visuelle.

Les défauts identifiés devront être suivis jusqu'à leur résolution avant la mise en production des pages concernées.

#### D-04 — Cartes géographiques

Conserver OpenStreetMap.

Claude devra :
- Vérifier le chargement et l'affichage des cartes.
- Isoler les erreurs de chargement des tuiles.
- Prévoir un affichage de remplacement en cas d'indisponibilité.
- Éviter que les erreurs cartographiques perturbent le reste de l'application.

Aucune suppression générale des fonctionnalités cartographiques n'est autorisée.

#### D-05 — Images et licences

Les images doivent respecter les règles suivantes :

- Utiliser uniquement des images dont les droits d'utilisation sont vérifiables.
- Privilégier les banques d'images gratuites avec licences compatibles.
- Favoriser les scènes humaines et locales de Zambie et de RDC.
- Conserver les emplacements temporaires lorsqu'une licence n'est pas confirmée.
- Documenter la source, l'auteur et la licence de chaque image intégrée.

Les images `hero.jpg`, `interpretation.jpg` et `partners.jpg` restent soumises à vérification avant utilisation en production.

Aucune image dont les droits sont incertains ne doit être considérée comme validée.

#### D-06 — Cohérence linguistique

La langue choisie doit être cohérente dès le premier rendu.

Le cookie `hc_lang` doit servir de référence pour déterminer la langue initiale côté serveur.

Objectif : supprimer le changement temporaire de langue, notamment le flash du français avant l'affichage de la langue choisie.

Cette règle s'applique à toutes les pages migrées.

#### D-07 — Pages privées et aperçus de conception

Maintenir une séparation stricte entre les aperçus de conception et les véritables pages privées.

Les quatre routes suivantes restent des aperçus de conception :

- `/dashboard`
- `/settings`
- `/nouveau-mot-de-passe`
- `/oauth-callback`

Elles doivent afficher clairement la mention :

**« Aperçu de conception — données fictives »**

ou une formulation équivalente déjà prévue dans le projet.

Conditions obligatoires :
- Utiliser exclusivement des données fictives.
- Ne pas exposer de données privées réelles.
- Ne pas utiliser de session réelle.
- Ne pas effectuer d'écriture backend.
- Ne pas exécuter de paiement, commande ou réservation réelle.
- Ne pas modifier réellement les paramètres ou les mots de passe.
- Ne pas traiter de véritables jetons OAuth.

Les autres pages privées restent protégées.

En l'absence de session valide, elles doivent afficher une invitation à se connecter, conformément au comportement attendu.

L'approbation de ces quatre aperçus ne constitue pas une autorisation de transformer toutes les pages privées en aperçus fictifs.

#### D-08 — Neuf classifications d'accès et route `/`

Le rapport M3 identifie neuf routes dont la classification d'accès reste incertaine, ainsi que la route `/`.

Claude ne doit pas inventer leur niveau d'accès.

Il doit produire un inventaire comprenant :
- La route concernée.
- Son comportement actuel dans Vite.
- Son usage fonctionnel.
- Sa classification proposée : publique, privée, partenaire ou administration.
- La justification de cette classification.
- Les conséquences éventuelles sur l'authentification et les autorisations.

Le propriétaire validera les propositions avant toute modification des protections.

#### D-09 — `PageRenderer` et `page-specs.js`

Ne pas supprimer immédiatement les composants génériques encore utilisés comme solutions de remplacement pour les routes non raccordées.

Claude doit :
1. Identifier toutes leurs dépendances.
2. Vérifier les routes qui les utilisent.
3. Déterminer les pages qui nécessitent un remplacement.
4. Proposer un plan de remplacement progressif.
5. Présenter les résultats et les tests de non-régression.

Aucune suppression ne doit intervenir avant validation et vérification qu'aucune route ne dépend encore de ces composants.

#### D-10 — Routes techniques temporaires

Les routes techniques de vérification et de diagnostic, notamment :

- `/m1-check`
- `/m2-check`
- `/m2-check/crash`

ainsi que les autres routes temporaires M1/M2 identifiées dans le projet, devront être supprimées avant la mise en production.

Avant leur suppression, Claude doit :
- Identifier leurs dépendances éventuelles.
- Vérifier qu'aucune fonctionnalité métier ne les utilise.
- Confirmer que leur suppression ne provoque aucune régression.

Ces routes ne doivent pas être accessibles publiquement en production.

---

### 3. Contraintes générales non négociables

Les décisions ci-dessus ne modifient pas les règles générales du projet.

Claude doit continuer à respecter les contraintes suivantes :

1. **Vite reste intact.** Aucune modification non autorisée de l'application Vite existante.
2. **Aucune reconstruction inutile.** Les services existants doivent être intégrés progressivement, pas reconstruits arbitrairement.
3. **Aucune modification du backend de production.** Les opérations sur le backend de production restent strictement limitées à la lecture autorisée.
4. **Aucun paiement réel.** Les tests de migration ne doivent pas déclencher de véritables transactions.
5. **Aucune donnée privée réelle dans les aperçus.**
6. **Aucun merge dans `main` sans autorisation explicite.**
7. **Aucun déploiement en production sans autorisation explicite.**
8. **Aucune suppression de fonctionnalité métier sans validation.**
9. **Aucun démarrage de l'intégration H-Money dans le cadre de cette autorisation.**

L'ordre d'intégration des services reste :

1. H-Money
2. H-Food
3. H-Learning

Chaque intégration devra être traitée dans une phase distincte et validée avant de passer à la suivante.

### 4. Travail demandé à Claude après réception

À partir de ces décisions, Claude doit :

1. Prendre connaissance de l'ensemble des décisions D-01 à D-10.
2. Vérifier leur correspondance avec l'état actuel de la branche M3.
3. Produire le fichier `M3_PHASE1_OWNER_DECISIONS.md`.
4. Mettre à jour le rapport de Phase 1 en indiquant les décisions désormais résolues.
5. Identifier les tâches techniques encore nécessaires pour fermer la Phase 1.
6. Présenter les éventuels conflits entre les décisions et l'implémentation actuelle.
7. Proposer un plan d'exécution ordonné avec critères d'acceptation et tests.

Claude doit distinguer clairement :
- Les décisions validées.
- Les travaux autorisés.
- Les travaux restant à proposer.
- Les éléments nécessitant une nouvelle autorisation du propriétaire.

### 5. Limites de l'autorisation

**Ce document autorise la formalisation des décisions, leur traduction en plan technique et les travaux de vérification nécessaires.**

Il ne constitue pas une autorisation de :
- Fusionner les PR #32, #33 ou #34.
- Déployer en production.
- Modifier le backend de production.
- Démarrer l'intégration H-Money.
- Supprimer des composants ou des fonctionnalités métier sans validation.
- Modifier les règles financières ou les flux de paiement.

Toute nouvelle décision structurante doit être présentée au propriétaire avant exécution.

### 6. Critère de clôture

La Phase 1 ne sera considérée comme officiellement clôturée qu'après :

- La prise en compte des dix décisions.
- La résolution ou la documentation des points encore ouverts.
- La présentation des tests et résultats de validation.
- La confirmation des éventuelles limites restantes.
- L'approbation explicite du propriétaire.

**Aucune clôture automatique n'est autorisée.**

---

**Décision finale du propriétaire :** les dix décisions D-01 à D-10 sont validées et constituent désormais la référence de travail pour la finalisation de M3 Phase 1.

**Fin du document.**

---
---

## ANNEXE CLAUDE — Statut de mise en œuvre au 4 décembre 2026 (branche `nextjs-m3-ux-ui`, commit 1fa8b00 + ce document)

Le texte ci-dessus est la décision du propriétaire, reproduite sans modification. Cette annexe est la seule partie rédigée par Claude.

### A. Correspondance décisions ↔ état actuel
| Décision | État actuel | Écart | Autorisation |
|---|---|---|---|
| D-01 Option A (CSR puis SSR progressif) | Conforme : 89 pages en rendu client, accueil en rendu serveur partiel, 0 erreur d'hydratation | Aucun | Appliquée |
| D-02 SSR : accueil puis langue | Non commencé. L'accueil serveur n'envoie que l'écran d'intro (451 caractères) | **Travail à faire** | À exécuter dans le plan (étapes 3–4), après votre feu vert |
| D-03 Accessibilité progressive | Suivi créé (`A11Y_DEFECTS_TRACKER.md`) : 9 défauts, dont 2 déjà corrigés (attribution Leaflet, nom de lien de couverture de cours) | Corrections non faites (volontaire) | À exécuter module par module |
| D-04 OpenStreetMap conservé | Cartes conservées. **Aucun affichage de remplacement** ; erreurs de tuiles non isolées. Tuiles non vérifiables depuis le sandbox (9 requêtes sur 9 bloquées) | **Travail à faire** + vérification hors sandbox | Étape 5 |
| D-05 Images | Conforme : aucune image non vérifiée ajoutée ; emplacements temporaires ; `PHOTOS.md` à jour ; 3 photos existantes marquées « à vérifier » | Aucun | Appliquée |
| D-06 Langue depuis `hc_lang` côté serveur | **Non conforme** : premier rendu toujours FR puis bascule (c'est le flash à supprimer) | **Travail à faire** (voir conflits C-1 à C-3) | Étape 3 |
| D-07 Aperçus / pages privées | 4 aperçus conformes (étiquetés, fictifs, sans session ni écriture). Pages privées : comportement de Vite repris | Écarts de formulation et 5 pages privées sans invitation de connexion (voir conflit C-6) | Vérification faite ; corrections à valider |
| D-08 Inventaire des 9 classes + `/` | Livré : `M3_PHASE1_ACCESS_INVENTORY.md` | Aucune modification de protection | Vous validez |
| D-09 Composants génériques | Audit livré (`M3_PHASE1_AUDITS.md` §1). **Rien supprimé** | Aucun | Suppression : nouvelle autorisation |
| D-10 Routes temporaires | Audit livré (`M3_PHASE1_AUDITS.md` §2). **Rien supprimé** | Aucun | Suppression : après votre validation |

### B. Distinction demandée
**Décisions validées** : D-01 à D-10 (texte ci-dessus).
**Travaux autorisés par ce document** : formalisation, plan technique, vérifications. Effectués : cette annexe, l'inventaire D-08, les audits D-09/D-10/D-04, le suivi D-03, la mise à jour du rapport, le plan d'exécution.
**Travaux restant à proposer** : tout le plan d'exécution (`M3_PHASE1_EXECUTION_PLAN.md`).
**Nécessitant une nouvelle autorisation** : exécution du plan (SSR, langue, accessibilité, repli cartographique), suppression de routes temporaires, suppression des composants génériques, application des classifications d'accès, toute fusion ou déploiement.

### C. Ce qui n'a pas été fait
Aucun merge, aucun déploiement, aucune modification de Vite, du backend ou des protections d'accès, aucune suppression de route ou de composant, H-Money non démarré.

---

<!-- Partie 3 : M3_PHASE1_REPORT.md -->
## HCOMPANY — Rapport de clôture M3 · Phase 1 (v3, 4 décembre 2026 — décisions D-01 à D-10 intégrées)

Branche `nextjs-m3-ux-ui` · PR #34 (Draft, base `nextjs-m2-routes-layouts`). Aucune fusion dans `main`, aucun déploiement en production, H-Money non commencé.

### 1. Résultat
La version Vite est reproduite dans Next.js : **94 routes** vérifiées en navigateur, sans erreur de console (réserves en §6). L'approche a changé en cours de Phase 1 : au lieu de refaire chaque page avec des gabarits génériques, les **composants Vite sont repris tels quels** (303 fichiers dans `src/port/`) avec des adaptateurs qui coupent tout accès réseau, toute session et tout paiement. Les captures côte à côte montrent un rendu identique à l'original (identité préservée). Les gabarits de la première partie de la Phase 1 sont conservés pour les 4 aperçus et comme maquettes de secours.

| Type | Nombre |
|---|---|
| Pages reproduites depuis les composants Vite | 90 (dont `/infos` en rendu serveur) |
| Aperçus fictifs étiquetés (routes à traiter individuellement) | 4 |
| Redirections conservées | voir matrice |

### 1 bis. Décisions du propriétaire D-01 à D-10 (4 décembre 2026) : statut
Texte officiel et annexe de mise en œuvre : `M3_PHASE1_OWNER_DECISIONS.md`. Plan d'exécution et conflits : `M3_PHASE1_EXECUTION_PLAN.md`.

| Décision | Statut | Reste à faire |
|---|---|---|
| D-01 Rendu : option A | **Résolue** (conforme) | — |
| D-02 SSR : accueil puis langue | Décidée, **non exécutée** | Étapes 3–4 du plan |
| D-03 Accessibilité par module | Décidée ; suivi ouvert (`A11Y_DEFECTS_TRACKER.md`, 9 défauts dont 2 déjà corrigés) | Étape 6 |
| D-04 OpenStreetMap conservé | Décidée ; repli **absent**, tuiles non vérifiables dans le sandbox | Étape 5 + contrôle hors sandbox |
| D-05 Images et licences | **Résolue** côté règles (rien d'incertain n'est validé) ; 3 photos « à vérifier » | Étape 7 (fichiers à fournir) |
| D-06 Langue via `hc_lang` côté serveur | Décidée, **non conforme aujourd'hui** (flash FR) | Étape 3 |
| D-07 Aperçus et pages privées | 4 aperçus **conformes** (mention à compléter sur 2) ; écarts notés sur 7 pages privées | Étapes 2 et 8 |
| D-08 Inventaire des 9 classes + `/` | **Inventaire livré** (`M3_PHASE1_ACCESS_INVENTORY.md`) ; protections inchangées | Votre validation, puis étape 8 |
| D-09 Composants génériques | **Audit livré** (`M3_PHASE1_AUDITS.md` §1) ; rien supprimé | Validation, puis étape 9 |
| D-10 Routes temporaires | **Audit livré** (`M3_PHASE1_AUDITS.md` §2) ; rien supprimé | Validation, puis étape 9 |

Conflits décisions ↔ implémentation : 12 identifiés (C-1 à C-12), dont les plus importants : le cookie `hc_lang` est supprimé par le choix « essentiels seulement » (C-1) ; l'anglais repose sur une auto-traduction du DOM, cause des erreurs d'hydratation (C-3) ; le contenu de l'accueil est masqué par l'intro et demande une modification de la copie portée (C-4) ; les tuiles de cartes ne sont pas vérifiables depuis le sandbox (C-8) ; `hero.jpg` montre des personnes identifiables (C-9).

### 2. Vos instructions du 4 décembre
**1. Rendu côté client.** Conservé pour les 89 pages concernées, sans le valider comme architecture définitive. Analyse SEO / performance / chargement, compromis et recommandations : `SSR_SEO_ANALYSIS.md`. Points clés : le rendu serveur de l'accueil ne contient aujourd'hui que l'écran d'intro (le contenu n'apparaît qu'après) ; chaque page charge ≈ 1 Mo de JS non compressé ; tout est en `noindex` donc le SEO n'est pas encore en jeu. Aucune erreur d'hydratation n'a été réintroduite. Décision demandée en §7.

**2. Quatre routes.**
| Route | Traitement |
|---|---|
| `/dashboard` | Aperçu fictif étiqueté « Données fictives », zone partenaire, aucune action métier |
| `/settings` | Aperçu de formulaire étiqueté ; envoi neutralisé ; aucune préférence enregistrée |
| `/nouveau-mot-de-passe` | Rôle préservé (saisie d'un nouveau mot de passe). Message explicite : le lien n'est pas vérifié, aucun mot de passe modifié, parcours non branché. Aucun jeton lu |
| `/oauth-callback` | Rôle préservé (point de retour technique). Plus de faux « chargement » : explication, aucun jeton lu, aucune session, aucune redirection ; lien « Retour à la connexion » |

**3. Finalisation.** Pages déplacées de `/portcheck` vers leurs vraies routes (groupe `(port)` et `app/app`), harnais supprimé, manifeste et tests mis à jour, 94 routes vérifiées. Étiquetage honnête : bannière « Aperçu hors ligne · données fictives » (dépliable) sur les pages portées, messages « non branché » pour toute action. Livrables : `M3_PHASE1_INVENTORY.md`, `M3_PHASE1_MATRIX.md` (matrice + reproduits / modifiés / manquants avec justification), `screenshots/` (36 comparaisons Vite | Next, bureau 1280 px et mobile 390 px, 18 pages), cette section de tests.

**4. Images.** `public/images/PHOTOS.md` : raison du blocage (le sandbox ne peut joindre aucune banque d'images ; les moteurs d'images ne donnent pas de fichiers avec preuve de licence), 9 emplacements à remplir avec le sujet souhaité (contextes zambien et congolais), procédure de vérification de licence, d'optimisation et de remplacement par les photos officielles, registre vide. Les 3 photos existantes (reprises de Vite) ont une licence **à confirmer**. Les requêtes vers des photos absentes (404) sont supprimées : l'illustration de marque s'affiche.

**5. Conditions de clôture.** Ce rapport ; Phase 2 non démarrée.

### 3. Tests et vérifications (build de production local)
| Contrôle | Résultat |
|---|---|
| Tests unitaires Next (`vitest`) | **36 / 36** |
| `verify-routes` (HTTP, 94 routes + redirections, en-têtes de sécurité, `noindex`, pas de cookie, pas de variable serveur) | **590 / 590** |
| Chargement navigateur des 94 routes (bureau) | **92 sans erreur ni vide** ; `/scanner` et `/qr/:code` n'affichent que l'invitation « connectez-vous » (comportement Vite sans session) |
| Responsive : 228 chargements (1440, 820, 390 px, mode sombre) | **0 débordement horizontal** |
| Erreurs de console sur ces 228 chargements | Seulement les tuiles OpenStreetMap des cartes (requêtes tierces, voir §6) |
| Accessibilité (axe-core, WCAG 2.1 AA + bonnes pratiques, 101 chargements) | Pages portées : **réserves héritées de Vite** (voir §6). Gabarits : 0 violation |
| Aucun appel réseau applicatif | `/api/geo` supprimé ; API neutralisée (0 requête vers un backend) |

### 4. Rapport responsive et visuel
- Trois largeurs (1440, 820, 390 px) + mode sombre sur les routes clés : aucun défilement horizontal, menus mobiles et coque `/app` fonctionnels.
- Comparaisons Vite | Next (`screenshots/`) : accueil, formations, restaurant, logement, shopping, transport, tourisme, money, connexion, création de compte, partenaire (U-Study), `/app`, interprétation, confidentialité, et les 4 aperçus. Les pages portées sont visuellement identiques ; les 4 aperçus diffèrent volontairement (étiquetés).
- Limites : captures en français, viewport (pas pleine page), bandeau cookies visible dans les deux versions ; les 90 pages ne sont pas toutes capturées (18 importantes). Les captures ont été prises avant le recentrage de la bannière « hors ligne » (cosmétique).

### 5. Fichiers livrés
`docs/m3/` : `M3_PHASE1_REPORT.md`, `M3_PHASE1_OWNER_DECISIONS.md`, `M3_PHASE1_EXECUTION_PLAN.md`, `M3_PHASE1_ACCESS_INVENTORY.md`, `M3_PHASE1_AUDITS.md`, `A11Y_DEFECTS_TRACKER.md`, `M3_PHASE1_INVENTORY.md`, `M3_PHASE1_MATRIX.md`, `SSR_SEO_ANALYSIS.md`, `PHASE1_COMPONENT_ARCHITECTURE.md`, `screenshots/`, `data/vite-inventory.json` · `public/images/PHOTOS.md`.

### 6. Réserves et problèmes connus
1. **Rendu client** (voir analyse) : pas de contenu dans le HTML initial des 89 pages portées ; accueil : intro seulement.
2. **Accessibilité héritée de Vite** (non corrigée pour rester fidèle, à traiter par module) : contraste insuffisant sur des étiquettes et boutons (formations, mode sombre), absence de landmark `<main>` sur 62 pages (« region »), doublon de `main` sur `/app/money`, ordre de titres sur `/formations/bouquets`. Pages concernées listées par axe ; correctifs simples mais visibles.
3. **Cartes** (`/app/transport`, `/app/colis`) : OpenStreetMap conservé (D-04) ; tuiles chargées depuis un tiers comme dans Vite ; repli d'affichage à prévoir.
4. **Langue** : premier rendu en français, puis langue réelle ; un visiteur anglophone voit un bref flash FR.
5. **Données** : toutes les listes sont vides ou en chargement, c'est attendu (aucun backend). L'assistant Avila et la bannière promo montrent leurs états hors ligne.
6. **Pages temporaires** à retirer avant production (D-10) : `/`, `/m1-check`, `/m2-check`, `/m2-check/crash`.
7. **Poids** : ≈ 1 Mo de JS non compressé par page.
8. **Images** : aucune photo sous licence vérifiée intégrée.
9. Les gabarits de la première partie (`page-specs.js`, `PageRenderer`) restent dans le code : 93 spécifications, dont 4 routées (les aperçus) et 89 non routées (maquettes de secours) : à supprimer ou à réutiliser, au choix.

### 7. Décisions et autorisations encore nécessaires
Les décisions D-01 à D-10 sont intégrées (voir 1 bis). Restent :
1. Valider le plan d'exécution et dire si vous voulez une PR par étape (`M3_PHASE1_EXECUTION_PLAN.md` §3).
2. Autoriser l'exécution des étapes 1 à 7 (SSR/langue, cartes, accessibilité, images, filets de tests).
3. Confirmer le repli de langue `Accept-Language` puis `fr` quand `hc_lang` est absent (C-1).
4. Valider ou modifier chaque classification de l'inventaire D-08, dont `/` (étape 8).
5. Autoriser les suppressions de l'étape 9 (routes temporaires, `AppShellPlaceholder`, partie du système générique).
6. Fournir des images à licence vérifiée et statuer sur `hero.jpg` (droit à l'image).
7. Désigner qui contrôle l'affichage réel des tuiles de carte.
8. Textes légaux / « À propos » officiels (toujours en attente).

### 8. Suite (après votre validation explicite uniquement)
Phase 2 H-Money → Phase 3 H-Food → Phase 4 H-Learning, chacune avec rapport, pages, captures, tests, problèmes connus et décisions.

---

<!-- Partie 4 : M3_PHASE1_ACCESS_INVENTORY.md -->
## M3 Phase 1 — Inventaire des classifications d'accès incertaines (D-08)

4 décembre 2026. **Aucune protection n'a été modifiée.** Ce document propose ; le propriétaire valide avant toute modification.
Sources : matrice M2 (`docs/m2/HCOMPANY_NEXTJS_ACCESS_MATRIX.md`), code Vite (`src/App.jsx`), observation en navigateur sur la branche M3 (sans session, API neutralisée ; relevé brut : `data/private-routes-no-session-2026-12-04.json`).
Limite : le comportement « avec session » de Vite n'a pas pu être observé (aucune connexion réelle autorisée) ; il est déduit du code et de la matrice M2.

### 1. Les 9 routes incertaines
| # | Route | Comportement actuel dans Vite | Usage fonctionnel | Classification M2 | **Proposée** | Justification | Conséquences sur authentification / autorisations |
|---|---|---|---|---|---|---|---|
| 1 | `/money` | Page consultable ; `requireAuth()` n'intervient qu'à l'envoi ou à la demande. Observé sans session : la page de comparaison s'affiche (taux, montants) | Comparer taux et frais, envoyer ou demander de l'argent | privé | **Publique (consultation) + actions privées** | Backend : lecture publique, écriture utilisateur. Un visiteur peut voir les taux avant de s'inscrire (valeur d'acquisition) | La page ne doit plus être « gardée » ; seules les actions d'envoi/demande exigent une session. Aucun changement de backend |
| 2 | `/app/money` | Même composant, version intégrée à l'application | Idem | privé | **Publique + actions privées** (comme `/money`) | Même composant | Identique ; décision commune avec `/money` |
| 3 | `/money/agent` | Redirige vers la connexion sans session (observé). Appels `compare`, `quote`, `corridors` publics côté backend | Espace « agent » H-Money ; sens exact non établi (rôle `agent` ou agent de transfert) | privé | **Privée (connecté) en attendant la définition du rôle** | Ne pas inventer un rôle : conserver le comportement actuel | Si le rôle `agent` est exigé : contrôle de rôle à vérifier côté backend (lecture seule) avant de le promettre au frontend |
| 4 | `/formations/inscription` | Exige la connexion (invitation de connexion observée) ; le backend accepte l'inscription **sans compte** (`get_optional_user`) | Inscription à une formation en présentiel | privé | **À trancher (décision métier)** ; à défaut **privée** (comportement actuel) | Conflit frontend/backend : seul le propriétaire sait si l'inscription anonyme est voulue | Si publique : retirer la garde frontend, vérifier limitation de débit et anti-abus. Si privée : aucun changement |
| 5 | `/formations/:id/regarder/:lessonId` | Réservée aux connectés ; observé : sans cours chargé, retour à `/formations`. Progression enregistrée si connecté | Lecture d'une leçon vidéo | privé | **Privée** (option : leçons d'aperçu publiques si le catalogue les marque) | Les vidéos sont décrites comme gratuites « sans compte obligatoire » sur la page formations : possible incohérence à confirmer | Si leçons publiques : garde conditionnelle par leçon, progression seulement pour connectés |
| 6 | `/paiement/:offerId` | Redirige vers la connexion (observé) ; écritures identifiées de niveau `partenaire` | Paiement d'une offre pour partenaire | privé | **Partenaire approuvé** | Écritures backend de niveau partenaire | Nécessite un contrôle « partenaire approuvé » en plus de la session ; aujourd'hui tout connecté atteint la page |
| 7 | `/restaurant/panier` | **Affiche le panier local sans session** (observé) ; le paiement exigerait un compte | Voir et modifier le panier de plats | privé | **Publique (consultation du panier local) + paiement privé** | Panier stocké localement ; lecture backend publique | Retirer la garde de page ; garder `requireAuth` au moment de payer/commander |
| 8 | `/shopping/suivi` | Aucune garde ; suivi par code de commande | Suivre une commande avec son code | public | **Publique avec secret (code)** — sous réserve d'une vérification backend | La protection repose sur le secret du code | À vérifier côté backend (lecture seule) : code seul ou code + téléphone, limitation de débit. Sinon risque d'énumération |
| 9 | `/shopping/agence` | Garde de module ; rôle exact (personnel d'agence) inconnu côté frontend ; backend : lecture/écriture « partenaire » | Gestion côté agence de livraison | privé | **Partenaire** (provisoire, à confirmer avec la définition du rôle « agence ») | Niveau backend = partenaire | Contrôle de rôle à prévoir ; aujourd'hui tout connecté |

### 2. La route `/`
| | |
|---|---|
| Vite | `RootGate` : attend l'état de session ; redirige vers `homeFor(user)` si connecté, sinon vers `/app` |
| Usage | Point d'entrée du site |
| Next actuel | Page technique temporaire M1 (à supprimer avant production) |
| **Proposée** | **Publique — redirection** : visiteur sans session → `/app` ; utilisateur connecté → page d'accueil de son rôle (`homeFor`) |
| Justification | Reproduit le comportement Vite |
| Conséquences | La partie « connecté » exige le fournisseur Utilisateur réel : à brancher plus tard (Phases ultérieures). En Phase 1 seule la redirection vers `/app` est faisable, sans session |

### 3. Observations hors des 9 (pour information, non modifiées)
Relevées pendant la vérification D-07 ; classées « privé » par M2 mais affichant un contenu sans invitation de connexion :
| Route | Observé sans session | Question |
|---|---|---|
| `/bienvenue` | Écran d'accueil de personnalisation (étapes, bouton « Commencer ») | Réservé aux nouveaux comptes ? Serait-elle publique ? |
| `/demande-partenariat` | Message « Il manque le lien de demande… nous contacter » (accès par lien personnel) | Accès par lien à jeton : ni public ni connecté au sens strict |
| `/shopping/commande` | Panier vide, « Continuer mes achats » | Même cas que `/restaurant/panier` |
| `/shopping/vendre` | Page de présentation « Vendre en ligne » avec bouton « Créer ma boutique » | Page marketing : probablement publique ; l'action est privée |

### 4. Décisions demandées
Pour chacune des 9 routes et `/` : accepter la classification proposée, en choisir une autre, ou demander une vérification backend. Les routes 4, 5, 6, 9 appellent une décision métier ; les routes 1, 2, 7, 8 une confirmation de principe ; la route 3 la définition du rôle « agent ».
Après validation seulement : mise à jour de `routes-manifest.js`, des gardes et des tests (plan, étape 8).

---

<!-- Partie 5 : M3_PHASE1_AUDITS.md -->
## M3 Phase 1 — Audits demandés par les décisions D-04, D-09 et D-10

4 décembre 2026. **Aucune suppression, aucune modification de comportement.** Constats seulement.

### 1. D-09 — `PageRenderer` et `page-specs.js`
#### 1.1 Dépendants actuels (routes)
| Route | Gabarit | Coque | Pourquoi le générique |
|---|---|---|---|
| `/dashboard` | `Dashboard` | `ConsoleShell` | Aperçu de conception (D-07) |
| `/settings` | `FormView` | `SiteShell` | Aperçu de conception (D-07) |
| `/nouveau-mot-de-passe` | `Auth` (variante `reset`) | `AuthShell` | Aperçu de conception (D-07) |
| `/oauth-callback` | `Auth` (variante `oauth`) | `AuthShell` | Aperçu de conception (D-07) |

**Ce sont les seules routes qui dépendent du système générique.** Les 90 autres pages utilisent les composants Vite portés (`src/port/`), qui n'importent rien du système générique (vérifié par recherche d'imports).

#### 1.2 Contenu du système générique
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

#### 1.3 Pages nécessitant un remplacement
Aucune page n'a besoin d'un remplacement pour l'instant : les 4 aperçus doivent **rester** des aperçus (D-07). Les 89 maquettes non routées ne servent à aucune route.
Remplacement possible plus tard, par module : si une page portée échoue ou doit être remplacée par une version Next native (Phases 2–4), sa maquette sert de point de départ.

#### 1.4 Plan de remplacement progressif proposé (aucune suppression avant validation)
1. **Maintenant** : tout garder ; ajouter un test qui échoue si une route non listée importe `PageRenderer` (détecte une dépendance cachée).
2. **Étape A (sûre)** : supprimer seulement `AppShellPlaceholder` (aucun importeur).
3. **Étape B** : isoler les 4 aperçus dans un dossier dédié `components/previews/` et ne garder que les 3 gabarits nécessaires (`Dashboard`, `FormView`, `Auth`) + coques, briques et données qu'ils importent ; les 89 maquettes non routées passent dans `docs/` (archive) ou sont supprimées.
4. **Étape C** : après chaque phase de service (H-Money, H-Food, H-Learning), réévaluer les gabarits restants.
**Tests de non-régression** : `vitest` 36/36 + `verify-routes` + rendu navigateur des 4 aperçus (captures avant/après identiques) + 0 violation axe sur les 4 aperçus.
**Condition de suppression** : votre validation et la preuve (test) qu'aucune route ne dépend plus des éléments supprimés.

### 2. D-10 — Routes techniques temporaires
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

### 3. D-04 — Cartes OpenStreetMap
| Constat | Détail |
|---|---|
| Où | `/app/transport`, `/app/colis` (composant `MapView`, Leaflet chargé côté client uniquement) |
| Chargement | Le conteneur Leaflet, les marqueurs et les lignes se créent sans erreur JavaScript |
| Tuiles | **9 requêtes de tuiles sur 9 échouent dans le sandbox** (réseau externe bloqué) : le fond de carte est vide ici. Le chargement réel des tuiles **n'a donc pas pu être vérifié** ; à contrôler sur un aperçu déployé ou sur votre poste |
| Isolation des erreurs | Les échecs sont des erreurs de chargement d'images (console), sans erreur JavaScript et sans effet sur le reste de la page ; mais **aucun événement `tileerror` n'est géré** |
| Affichage de remplacement | **Absent** : un fond vide s'affiche si les tuiles sont indisponibles |
| Autre | `/app/logement` n'utilise pas de carte Leaflet ; l'attribution Leaflet était insuffisamment contrastée : corrigée (0 violation axe) |
Travail proposé (étape 5 du plan) : écouter `tileerror` ; après N échecs consécutifs, afficher un fond de remplacement (aplat neutre, message « Fond de carte indisponible », marqueurs et lignes conservés) ; test avec blocage réseau simulé ; vérification manuelle avec le réseau réel.

---

<!-- Partie 6 : A11Y_DEFECTS_TRACKER.md -->
## Suivi des défauts d'accessibilité hérités de Vite (D-03)

Relevé axe-core 4.x (WCAG 2.0/2.1 A + AA + bonnes pratiques) du 4 décembre 2026 sur 101 chargements (94 routes + variantes sombres). Données brutes : `data/a11y-axe-2026-12-04.json`.
Règle D-03 : correction module par module, **sans régression fonctionnelle ni visuelle** ; chaque défaut reste « Ouvert » jusqu'à correction vérifiée, et doit être « Résolu » avant la mise en production des pages concernées.

| ID | Règle axe | Gravité | Pages | Module | Cause probable | Correction proposée | Statut |
|---|---|---|---|---|---|---|---|
| A11Y-01 | `region` | Modérée | **62 pages** (liste dans le JSON) | Tous | Contenu hors repère : conteneurs `div.min-h-screen` sans `<main>` | Un seul `<main>` par page, au niveau du conteneur de page ; coordonner avec A11Y-03 | Ouvert |
| A11Y-02 | `region` (sombre) | Modérée | `/formations`, `/shopping/produits`, `/restaurant` | Formations, Shopping, Restaurant | Champ de recherche hors repère | Placer dans `<main>` ou `role="search"` | Ouvert |
| A11Y-03 | `landmark-main-is-top-level`, `landmark-no-duplicate-main`, `landmark-unique` | Modérée | `/app/money`, `/restaurant/plats` | App, Restaurant | `<main>` imbriqué dans la coque `/app` (`#app-main`) | Convertir le `<main>` interne de `MoneyHome` (version intégrée) en `<section>` | Ouvert |
| A11Y-04 | `color-contrast` | Sérieuse | `/formations`, `/formations/bouquets`, `/formations/c1`, `/formations/c1/regarder/l1`, `/partenaires/h-learning` | Formations | Étiquettes 10 px en majuscules, couleur claire sur fond clair | Assombrir la couleur du texte (jeton) sans changer la teinte de marque | Ouvert |
| A11Y-05 | `color-contrast` (sombre) | Sérieuse | `/app`, `/money`, `/formations` | App, Money, Formations | Bouton principal : texte/fond insuffisants en mode sombre | Ajuster les jetons du bouton en mode sombre | Ouvert |
| A11Y-06 | `heading-order` | Modérée | `/formations/bouquets` | Formations | `h3` sans `h2` précédent | Passer le titre au niveau `h2` ou ajouter un `h2` masqué | Ouvert |
| A11Y-07 | `link-in-text-block` | Sérieuse | `/app/transport`, `/app/colis` | App (cartes) | Lien d'attribution Leaflet distinguable seulement par la couleur | Souligner (`globals.css`) | **Résolu** (0 violation axe vérifiée le 4 déc.) |
| A11Y-08 | `link-name` | Sérieuse | `/infos`, `/services/*`, `/h/*` | Accueil, Services | Lien de couverture de cours sans nom | `aria-label` ajouté à `Learning.jsx` | **Résolu** (absent du relevé final) |
| A11Y-09 | Rendu client : page vide sans JavaScript | Info | 89 pages portées | Tous | Rendu 100 % client (D-01) | Réduit par le SSR progressif (D-02) | Ouvert, lié à D-02 |

**Non couverts par l'outil automatique** (vérification manuelle à planifier par module) : navigation clavier complète, lecteur d'écran, ordre de focus des modales et du bandeau cookies, sous-titres des vidéos, zoom 200 %.
**Critère de fermeture d'un module** : 0 violation axe sur ses pages en clair et en sombre + captures avant/après sans écart visuel + tests `vitest` et `verify-routes` verts.
