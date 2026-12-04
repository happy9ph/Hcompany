# HCOMPANY — Rapport M3 · Phase 1 (Modernisation UX/UI dans Next.js)

Date : 4 décembre 2026 · Branche `nextjs-m3-ux-ui` (depuis `nextjs-m2-routes-layouts`) · Draft PR vers `nextjs-m2-routes-layouts`
Statut : **Phase 1 livrée pour validation. Phase 2 (H-Money) non démarrée.** Aucune fusion, aucun déploiement de production, `main` et Vite intacts.

## 1. Ce qui a été fait

Les **94 pages** de l'application Vite ont maintenant une interface Next.js modernisée (publique, authentification, application `/app`, espaces partenaire/agent/admin, H-Money, H-Food, H-Learning, H-Shopping, H-Transport, H-Tourisme, H-Stays, pages légales/information), construite sur un design system réutilisable.

Identité conservée (relevée dans Vite) : palette café/crème, Fraunces + Inter, structure de navigation (services, `/app`, espaces de gestion), personnalité par service — H-Food jaune, H-Stays vert profond, H-Money bleu ardoise + accent orangé, H-Learning brun, H-Shopping cuivre, H-Transport graphite/or, H-Tourisme sarcelle. Pas de nouvelle marque.

Améliorations : hiérarchie visuelle et typographie ; espacements réguliers ; navigation (en-tête collant, tiroir mobile, barre d'onglets basse dans `/app`, barre latérale `/app` et console) ; boutons/formulaires (champs étiquetés, aides et erreurs reliées) ; cartes et tableaux ; états chargement/vide/erreur ; thème sombre ; responsive 390 / 820 / 1440 px ; accessibilité.

Architecture : voir `PHASE1_COMPONENT_ARCHITECTURE.md` (jetons → identité par service → primitives `ui/` → coques → 15 gabarits → spécifications par route → `PageRenderer`).

## 2. Règles de Phase 1 respectées

| Règle | Application |
|---|---|
| Données fictives clairement identifiées | Badge « Données fictives » sur chaque bloc de données + bandeau « Aperçu de conception » |
| Pas de fonctionnalité métier inventée | Gabarits génériques ; textes décrivant l'interface, pas de promesse |
| Pas de paiement réel, règles financières et autorisations backend intactes | Aucun appel réseau ; boutons de paiement/réservation/envoi/connexion **désactivés avec raison affichée** |
| Pas de simulation présentée comme réelle | Tout service non prêt (tous sauf la marque) est signalé ; un test l'impose |
| Composants réutilisables | 15 gabarits, ~25 composants, 1 mécanisme d'identité par service |
| Vite, `main`, production intacts | 0 fichier hors `next-app/` modifié ; tests Vite 139/139 |

## 3. Tests et vérifications

| Contrôle | Résultat |
|---|---|
| Tests Next (`npm test` dans `next-app/`) | **36/36** (29 existants + 7 nouveaux : spécification par page, liens valides, icônes connues, spécifications sérialisables, services non prêts) |
| `next build` | OK, 100 routes |
| `verify:routes` (770 contrôles HTTP) | **770 OK, 0 échec** |
| Navigateur : 228 chargements (94 pages × mobile 390 + bureau 1440, 20 pages clés en tablette 820 et en thème sombre) | **0 erreur console, 0 erreur de page, 0 requête `/api`, 0 requête externe, 0 débordement horizontal** |
| Accessibilité automatisée (axe-core, WCAG 2 A/AA, 2.1 AA + bonnes pratiques) : 94 pages en clair + 8 en sombre | **0 violation** (après correction de 6 familles : contraste de la console, landmarks `aside` non nommés, ordre des titres, titres `h1` manquants sur les pages de recherche, contrastes sur aplats de service) |
| Tests Vite (`--exclude "next-app/**"`) | **139/139** |

## 4. Captures (transmises avec ce rapport)

Accueil app, H-Food, H-Learning, H-Tourisme, détail restaurant, connexion, création de compte, tableau de bord partenaire, produits, mobile (390 px) et thème sombre.

## 5. Problèmes connus et réserves

- **Pas de test humain** sur lecteur d'écran ni sur vrais appareils ; seuls axe-core et Chromium ont été utilisés. axe ne couvre qu'une partie de WCAG.
- **Images** : aucune image réelle ; aplats de couleur + icônes (visuels illustratifs). Les photos des services sont à fournir (voir §6).
- **Textes** : français uniquement, sans mécanisme de langue (la stratégie reste à trancher, cf. M2). Les textes sont rédigés pour l'interface, pas repris mot à mot de Vite.
- **Pas de parité fonctionnelle** avec Vite : cartes (Leaflet), lecteur vidéo, QR réel, chatbot, bandeau cookies, panier, session : hors Phase 1.
- **Pages privées** : affichées en aperçu (fictif) sans session ; `data-access-gate` et classification M2 provisoire conservés. Les 9 points d'accès incertains de M2 restent ouverts.
- **Métadonnées** : inchangées (titres « migration M2 ») — la matrice M2 n'est pas validée.
- Les mises en page par gabarit sont génériques : chaque service aura des écrans plus fins dans sa phase (H-Money d'abord).
- Pages techniques temporaires (`/`, `/m1-check`, `/m2-check*`, sondes M1) toujours présentes, à supprimer avant production.
- Doublon de fil d'Ariane (« Restaurant › Restaurant ») sur les fiches détail génériques.
- Un test Vite a échoué une fois sous forte charge CPU (concurrence avec le navigateur), puis 139/139 ; non reproductible, sans lien avec le code modifié.

## 6. Décisions attendues du propriétaire

1. **Valider (ou demander des corrections sur) l'interface de Phase 1** avant toute Phase 2.
2. **Pages privées en aperçu** : confirmer que l'affichage d'un aperçu fictif sans session est acceptable en preview (alternative : bloquer comme en M2 et montrer seulement les écrans publics).
3. **Photos et illustrations** par service (ou autorisation de banques d'images libres de droits).
4. **Stratégie de langue** (FR seul, FR/EN, préfixe d'URL) avant les textes définitifs.
5. **Contenu légal et « À propos »** officiels à reprendre de Vite.
6. Rappel M2 : 9 classifications d'accès incertaines, métadonnées, `/`, backend de test.

## 7. Suite proposée (après validation uniquement)

Phase 2 — H-Money (fonctionnel, sans paiement réel en test) ; puis H-Food ; puis H-Learning. Chaque phase : rapport, pages et composants, captures, tests, réserves, décisions.
