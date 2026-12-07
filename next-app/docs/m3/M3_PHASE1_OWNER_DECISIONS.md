# M3 — Décisions officielles du propriétaire
## Phase 1 — Hcompany Next.js Migration

**Date :** 4 décembre 2026  
**Statut :** DÉCISIONS VALIDÉES PAR LE PROPRIÉTAIRE  
**Référence :** `M3_PHASE1_OWNER_DECISIONS.md`

---

## 1. Objet du document

Ce document formalise les décisions du propriétaire concernant la Phase 1 de la mission M3.

Il constitue la référence obligatoire pour la suite du travail de Claude sur la migration progressive de Hcompany de Vite vers Next.js.

Claude doit respecter ces décisions sans les interpréter comme une autorisation générale de modifier le périmètre du projet.

## 2. Décisions officiellement validées

### D-01 — Architecture de rendu

**Décision : OPTION A APPROUVÉE.**

Conserver temporairement le rendu côté client (Client-Side Rendering), puis améliorer progressivement le rendu côté serveur (Server-Side Rendering).

Objectif : éviter les régressions d'hydratation déjà rencontrées pendant le portage des composants Vite.

### D-02 — Priorité du SSR

Le traitement progressif du SSR commencera par :

1. La page d'accueil : rendre le contenu principal disponible côté serveur.
2. La gestion de la langue : garantir la cohérence linguistique dès le premier affichage.

L'amélioration sera ensuite étendue progressivement aux autres pages publiques.

### D-03 — Accessibilité

Les défauts d'accessibilité hérités de Vite doivent être corrigés progressivement, module par module.

Cela comprend notamment :
- Les contrastes insuffisants.
- Les problèmes de repères principaux (`main`).
- Les doublons de repères principaux.
- Les problèmes de hiérarchie des titres.

Les corrections ne doivent pas provoquer de régression fonctionnelle ou visuelle.

Les défauts identifiés devront être suivis jusqu'à leur résolution avant la mise en production des pages concernées.

### D-04 — Cartes géographiques

Conserver OpenStreetMap.

Claude devra :
- Vérifier le chargement et l'affichage des cartes.
- Isoler les erreurs de chargement des tuiles.
- Prévoir un affichage de remplacement en cas d'indisponibilité.
- Éviter que les erreurs cartographiques perturbent le reste de l'application.

Aucune suppression générale des fonctionnalités cartographiques n'est autorisée.

### D-05 — Images et licences

Les images doivent respecter les règles suivantes :

- Utiliser uniquement des images dont les droits d'utilisation sont vérifiables.
- Privilégier les banques d'images gratuites avec licences compatibles.
- Favoriser les scènes humaines et locales de Zambie et de RDC.
- Conserver les emplacements temporaires lorsqu'une licence n'est pas confirmée.
- Documenter la source, l'auteur et la licence de chaque image intégrée.

Les images `hero.jpg`, `interpretation.jpg` et `partners.jpg` restent soumises à vérification avant utilisation en production.

Aucune image dont les droits sont incertains ne doit être considérée comme validée.

### D-06 — Cohérence linguistique

La langue choisie doit être cohérente dès le premier rendu.

Le cookie `hc_lang` doit servir de référence pour déterminer la langue initiale côté serveur.

Objectif : supprimer le changement temporaire de langue, notamment le flash du français avant l'affichage de la langue choisie.

Cette règle s'applique à toutes les pages migrées.

### D-07 — Pages privées et aperçus de conception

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

### D-08 — Neuf classifications d'accès et route `/`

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

### D-09 — `PageRenderer` et `page-specs.js`

Ne pas supprimer immédiatement les composants génériques encore utilisés comme solutions de remplacement pour les routes non raccordées.

Claude doit :
1. Identifier toutes leurs dépendances.
2. Vérifier les routes qui les utilisent.
3. Déterminer les pages qui nécessitent un remplacement.
4. Proposer un plan de remplacement progressif.
5. Présenter les résultats et les tests de non-régression.

Aucune suppression ne doit intervenir avant validation et vérification qu'aucune route ne dépend encore de ces composants.

### D-10 — Routes techniques temporaires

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

## 3. Contraintes générales non négociables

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

## 4. Travail demandé à Claude après réception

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

## 5. Limites de l'autorisation

**Ce document autorise la formalisation des décisions, leur traduction en plan technique et les travaux de vérification nécessaires.**

Il ne constitue pas une autorisation de :
- Fusionner les PR #32, #33 ou #34.
- Déployer en production.
- Modifier le backend de production.
- Démarrer l'intégration H-Money.
- Supprimer des composants ou des fonctionnalités métier sans validation.
- Modifier les règles financières ou les flux de paiement.

Toute nouvelle décision structurante doit être présentée au propriétaire avant exécution.

## 6. Critère de clôture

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

# ANNEXE CLAUDE — Statut de mise en œuvre au 4 décembre 2026 (branche `nextjs-m3-ux-ui`, commit 1fa8b00 + ce document)

Le texte ci-dessus est la décision du propriétaire, reproduite sans modification. Cette annexe est la seule partie rédigée par Claude.

## A. Correspondance décisions ↔ état actuel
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

## B. Distinction demandée
**Décisions validées** : D-01 à D-10 (texte ci-dessus).
**Travaux autorisés par ce document** : formalisation, plan technique, vérifications. Effectués : cette annexe, l'inventaire D-08, les audits D-09/D-10/D-04, le suivi D-03, la mise à jour du rapport, le plan d'exécution.
**Travaux restant à proposer** : tout le plan d'exécution (`M3_PHASE1_EXECUTION_PLAN.md`).
**Nécessitant une nouvelle autorisation** : exécution du plan (SSR, langue, accessibilité, repli cartographique), suppression de routes temporaires, suppression des composants génériques, application des classifications d'accès, toute fusion ou déploiement.

## C. Ce qui n'a pas été fait
Aucun merge, aucun déploiement, aucune modification de Vite, du backend ou des protections d'accès, aucune suppression de route ou de composant, H-Money non démarré.
