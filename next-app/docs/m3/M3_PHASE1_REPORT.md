# HCOMPANY — Rapport de clôture M3 · Phase 1 (v2, 4 décembre 2026)

Branche `nextjs-m3-ux-ui` · PR #34 (Draft, base `nextjs-m2-routes-layouts`). Aucune fusion dans `main`, aucun déploiement en production, H-Money non commencé.

## 1. Résultat
La version Vite est reproduite dans Next.js : **94 routes** vérifiées en navigateur, sans erreur de console (réserves en §6). L'approche a changé en cours de Phase 1 : au lieu de refaire chaque page avec des gabarits génériques, les **composants Vite sont repris tels quels** (303 fichiers dans `src/port/`) avec des adaptateurs qui coupent tout accès réseau, toute session et tout paiement. Les captures côte à côte montrent un rendu identique à l'original (identité préservée). Les gabarits de la première partie de la Phase 1 sont conservés pour les 4 aperçus et comme maquettes de secours.

| Type | Nombre |
|---|---|
| Pages reproduites depuis les composants Vite | 90 (dont `/infos` en rendu serveur) |
| Aperçus fictifs étiquetés (routes à traiter individuellement) | 4 |
| Redirections conservées | voir matrice |

## 2. Vos instructions du 4 décembre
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

## 3. Tests et vérifications (build de production local)
| Contrôle | Résultat |
|---|---|
| Tests unitaires Next (`vitest`) | **36 / 36** |
| `verify-routes` (HTTP, 94 routes + redirections, en-têtes de sécurité, `noindex`, pas de cookie, pas de variable serveur) | **590 / 590** |
| Chargement navigateur des 94 routes (bureau) | **92 sans erreur ni vide** ; `/scanner` et `/qr/:code` n'affichent que l'invitation « connectez-vous » (comportement Vite sans session) |
| Responsive : 228 chargements (1440, 820, 390 px, mode sombre) | **0 débordement horizontal** |
| Erreurs de console sur ces 228 chargements | Seulement les tuiles OpenStreetMap des cartes (requêtes tierces, voir §6) |
| Accessibilité (axe-core, WCAG 2.1 AA + bonnes pratiques, 101 chargements) | Pages portées : **réserves héritées de Vite** (voir §6). Gabarits : 0 violation |
| Aucun appel réseau applicatif | `/api/geo` supprimé ; API neutralisée (0 requête vers un backend) |

## 4. Rapport responsive et visuel
- Trois largeurs (1440, 820, 390 px) + mode sombre sur les routes clés : aucun défilement horizontal, menus mobiles et coque `/app` fonctionnels.
- Comparaisons Vite | Next (`screenshots/`) : accueil, formations, restaurant, logement, shopping, transport, tourisme, money, connexion, création de compte, partenaire (U-Study), `/app`, interprétation, confidentialité, et les 4 aperçus. Les pages portées sont visuellement identiques ; les 4 aperçus diffèrent volontairement (étiquetés).
- Limites : captures en français, viewport (pas pleine page), bandeau cookies visible dans les deux versions ; les 90 pages ne sont pas toutes capturées (18 importantes). Les captures ont été prises avant le recentrage de la bannière « hors ligne » (cosmétique).

## 5. Fichiers livrés
`docs/m3/` : `M3_PHASE1_REPORT.md`, `M3_PHASE1_INVENTORY.md`, `M3_PHASE1_MATRIX.md`, `SSR_SEO_ANALYSIS.md`, `PHASE1_COMPONENT_ARCHITECTURE.md`, `screenshots/`, `data/vite-inventory.json` · `public/images/PHOTOS.md`.

## 6. Réserves et problèmes connus
1. **Rendu client** (voir analyse) : pas de contenu dans le HTML initial des 89 pages portées ; accueil : intro seulement.
2. **Accessibilité héritée de Vite** (non corrigée pour rester fidèle, à traiter par module) : contraste insuffisant sur des étiquettes et boutons (formations, mode sombre), absence de landmark `<main>` sur 62 pages (« region »), doublon de `main` sur `/app/money`, ordre de titres sur `/formations/bouquets`. Pages concernées listées par axe ; correctifs simples mais visibles.
3. **Cartes** (`/app/transport`, `/app/colis`) : tuiles OpenStreetMap chargées depuis un tiers (comme Vite) ; à confirmer au regard de la vie privée (adresse IP des visiteurs).
4. **Langue** : premier rendu en français, puis langue réelle ; un visiteur anglophone voit un bref flash FR.
5. **Données** : toutes les listes sont vides ou en chargement, c'est attendu (aucun backend). L'assistant Avila et la bannière promo montrent leurs états hors ligne.
6. **Pages temporaires** à retirer avant production : `/`, `/m1-check`, `/m2-check*`.
7. **Poids** : ≈ 1 Mo de JS non compressé par page.
8. **Images** : aucune photo sous licence vérifiée intégrée.
9. Les gabarits de la première partie (`page-specs.js`, `PageRenderer`) restent dans le code pour 83 routes sans être routés (maquettes de secours) : à supprimer ou à réutiliser, au choix.

## 7. Décisions nécessaires
1. **Architecture de rendu** : A (rendu client maintenant, R1–R4 par module en Phases 2–4, recommandé) ou B (traiter l'accueil et la langue serveur avant la clôture).
2. **Aperçus privés** : confirmer les 4 aperçus fictifs ; confirmer que les autres pages privées restent « sans session » (écran de connexion de Vite).
3. **Accessibilité héritée** : corriger maintenant (écart avec Vite) ou par module.
4. **Cartes OpenStreetMap** : acceptées en l'état ou remplacées/masquées.
5. **Images** : fournir des fichiers à licence vérifiée (ou autoriser l'accès réseau à une banque) ; confirmer la licence des 3 photos existantes.
6. **Langue** (FR/EN) : confirmer le comportement de langue par défaut.
7. **Contenus légaux / « À propos »** : texte officiel à valider.
8. **Classes d'accès incertaines de M2** (9) et **`/`** : toujours en attente.
9. **Gabarits de secours** : conserver ou supprimer.
10. **Pages temporaires** : confirmer leur suppression avant production.

## 8. Suite (après votre validation explicite uniquement)
Phase 2 H-Money → Phase 3 H-Food → Phase 4 H-Learning, chacune avec rapport, pages, captures, tests, problèmes connus et décisions.
