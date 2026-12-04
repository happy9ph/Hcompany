# M3 Phase 1 — Inventaire complet de la version Vite

Source : analyse statique de `src/` du dépôt Vite (328 fichiers JS/JSX) + rendu en navigateur. Généré le 4 décembre 2026.

## 1. Synthèse

| Mesure | Valeur |
|---|---|
| Fichiers source | 328 |
| Routes (pages) | 94 (+ 4 redirections) |
| Fichiers avec animations (framer-motion) | 72 |
| Fichiers avec révélation au défilement | 13 |
| Fichiers avec CSS animé | 147 |
| Fichiers avec variantes responsive (md:/lg:) | 171 |
| Fichiers avec mode sombre | 33 |
| Fichiers avec formulaires | 76 |
| Fichiers avec fenêtres modales | 45 |
| Fichiers avec graphiques | 1 |
| Fichiers avec cartes Leaflet | 1 |
| Fichiers avec 3D (canvas/three) | 12 |
| Fichiers avec SVG intégré | 32 |
| Icônes distinctes (lucide-react) | 225 |
| Images raster | 3 (`hero.jpg`, `interpretation.jpg`, `partners.jpg`) + vidéo démo ; le reste est de l'illustration SVG |

## 2. Interfaces par type d'accès (classement provisoire M2)

| Accès | Nombre | Routes |
|---|---|---|
| admin | 1 | `/admin` |
| agent | 1 | `/agent` |
| partner | 1 | `/dashboard` |
| private | 44 | `/app/money`, `/app/factures`, `/money/facture/:code`, `/money`, `/money/demande/:code`, `/money/agent`, `/demande-partenariat`, `/settings`, `/compte`, `/formations/inscription`, `/formations/bouquets/:code/paiement`, `/formations/mon-bouquet`, `/formations/:id/regarder/:lessonId`, `/scanner`, `/qr/:code`, `/paiement/:offerId`, `/shopping/commande`, `/shopping/mes-commandes`, `/shopping/mes-commandes/:code`, `/shopping/favoris`, `/shopping/vendre`, `/shopping/vendeur`, `/shopping/vendeur/produit/:id`, `/shopping/agence`, `/transport/reserver/:id`, `/transport/mes-billets`, `/transport/mes-billets/:code`, `/transport/agence`, `/transport/mes-colis`, `/restaurant/mes-reservations`, `/restaurant/pro`, `/restaurant/pro/commandes`, `/restaurant/pro/avis`, `/restaurant/panier`, `/restaurant/commandes`, `/tourisme/mes-reservations`, `/tourisme/pro`, `/logement/reserver/:slug`, `/logement/mes-sejours`, `/logement/mes-sejours/:code`, `/logement/favoris`, `/logement/hote`, `/logement/hote/logement/:id`, `/bienvenue` |
| public | 47 | `/infos`, `/app`, `/app/transport`, `/app/colis`, `/app/logement`, `/services/:slug`, `/h/:slug`, `/formations`, `/formations/bouquets`, `/formations/:id`, `/partenaires/h-learning`, `/partenaires/u-study`, `/partenaires/:slug`, `/connexion`, `/connexion-qr`, `/creer-un-compte`, `/verifier`, `/mot-de-passe-oublie`, `/nouveau-mot-de-passe`, `/oauth-callback`, `/interpretation`, `/shopping`, `/shopping/accueil`, `/shopping/produits`, `/shopping/produit/:id`, `/shopping/boutique/:slug`, `/shopping/panier`, `/shopping/suivi`, `/transport`, `/transport/recherche`, `/transport/trajet/:id`, `/transport/colis`, `/transport/colis/:id`, `/restaurant`, `/restaurant/recherche`, `/restaurant/r/:slug`, `/restaurant/plats`, `/restaurant/commandes/:code`, `/tourisme`, `/tourisme/recherche`, `/tourisme/t/:slug`, `/logement`, `/logement/recherche`, `/logement/s/:slug`, `/logement/hote-profil/:id`, `/confidentialite`, `/conditions` |

## 3. Éléments globaux (App.jsx)

- HeadManager (titre/méta par route, FR/EN) · ScrollToTop · bandeau cookies (CookieNotice) · assistant Avila (Chatbot) · bannière promo flottante (FloatingPromo) · NetworkStatusBanner · écran de changement de langue.
- Fournisseurs : Language (FR/EN, auto-traduction de secours), Region (pays/devise/taux), Toast, User, Cart, Theme (clair/sombre/système).

## 4. Pages et ressources visuelles par route (fermeture des dépendances)

| Route | Fichiers | Animations | Révélations | Icônes | Images | Carte/3D/Graphique | Modales | Formulaires |
|---|---|---|---|---|---|---|---|---|
| `/infos` | 36 | 22 | 7 | 38 | 6 | — | 4 | 3 |
| `/dashboard` | 23 | 4 | 0 | 48 | 0 | graphique | 0 | 6 |
| `/app` | 9 | 4 | 0 | 30 | 0 | — | 3 | 1 |
| `/money` | 14 | 1 | 0 | 25 | 0 | — | 4 | 2 |
| `/factures` | 5 | 1 | 0 | 9 | 0 | — | 2 | 1 |
| `/transport` | 6 | 1 | 0 | 7 | 1 | carte, 3D | 2 | 0 |
| `/colis` | 6 | 1 | 0 | 3 | 1 | carte, 3D | 2 | 1 |
| `/logement` | 9 | 3 | 0 | 42 | 0 | 3D | 3 | 0 |
| `/money/facture/:code` | 11 | 1 | 0 | 17 | 0 | — | 2 | 2 |
| `/money` | 14 | 1 | 0 | 25 | 0 | — | 4 | 2 |
| `/money/demande/:code` | 9 | 1 | 0 | 10 | 0 | — | 0 | 1 |
| `/money/agent` | 6 | 1 | 0 | 8 | 0 | — | 0 | 0 |
| `/demande-partenariat` | 3 | 1 | 0 | 3 | 0 | — | 0 | 1 |
| `/settings` | 5 | 2 | 0 | 12 | 0 | — | 0 | 1 |
| `/compte` | 8 | 4 | 0 | 23 | 0 | — | 0 | 2 |
| `/admin` | 35 | 2 | 0 | 86 | 0 | — | 5 | 15 |
| `/agent` | 6 | 2 | 0 | 13 | 0 | — | 1 | 1 |
| `/services/:slug` | 13 | 7 | 0 | 14 | 0 | — | 0 | 0 |
| `/h/:slug` | 16 | 9 | 3 | 38 | 0 | — | 1 | 1 |
| `/formations` | 13 | 6 | 0 | 30 | 0 | — | 0 | 0 |
| `/formations/inscription` | 11 | 5 | 0 | 18 | 0 | — | 0 | 1 |
| `/formations/bouquets` | 12 | 6 | 0 | 21 | 0 | — | 0 | 0 |
| `/formations/bouquets/:code/paiement` | 9 | 5 | 0 | 21 | 0 | — | 0 | 1 |
| `/formations/mon-bouquet` | 9 | 4 | 0 | 19 | 0 | — | 0 | 1 |
| `/formations/:id` | 13 | 6 | 0 | 29 | 0 | — | 0 | 0 |
| `/formations/:id/regarder/:lessonId` | 12 | 4 | 0 | 23 | 0 | — | 0 | 0 |
| `/partenaires/h-learning` | 13 | 6 | 0 | 30 | 0 | — | 0 | 0 |
| `/partenaires/u-study` | 18 | 10 | 0 | 27 | 0 | — | 0 | 0 |
| `/partenaires/:slug` | 21 | 13 | 0 | 19 | 1 | — | 2 | 2 |
| `/connexion` | 6 | 5 | 0 | 8 | 0 | — | 0 | 0 |
| `/connexion-qr` | 4 | 1 | 0 | 5 | 0 | — | 0 | 0 |
| `/scanner` | 3 | 1 | 0 | 6 | 0 | — | 0 | 1 |
| `/qr/:code` | 3 | 1 | 0 | 6 | 0 | — | 0 | 1 |
| `/creer-un-compte` | 6 | 4 | 0 | 7 | 0 | — | 0 | 1 |
| `/verifier` | 5 | 5 | 0 | 6 | 0 | — | 0 | 0 |
| `/mot-de-passe-oublie` | 4 | 3 | 0 | 5 | 0 | — | 0 | 1 |
| `/nouveau-mot-de-passe` | 3 | 2 | 0 | 3 | 0 | — | 0 | 1 |
| `/oauth-callback` | 2 | 2 | 0 | 0 | 0 | — | 0 | 0 |
| `/paiement/:offerId` | 1 | 1 | 0 | 8 | 0 | — | 0 | 0 |
| `/interpretation` | 9 | 5 | 0 | 13 | 1 | — | 0 | 0 |
| `/shopping` | 11 | 4 | 0 | 25 | 0 | — | 1 | 2 |
| `/shopping/accueil` | 11 | 4 | 0 | 36 | 0 | — | 0 | 1 |
| `/shopping/produits` | 11 | 4 | 0 | 25 | 0 | — | 1 | 2 |
| `/shopping/produit/:id` | 12 | 4 | 0 | 27 | 0 | 3D | 0 | 1 |
| `/shopping/boutique/:slug` | 11 | 4 | 0 | 26 | 0 | — | 0 | 1 |
| `/shopping/panier` | 11 | 4 | 0 | 27 | 0 | — | 0 | 1 |
| `/shopping/commande` | 11 | 5 | 0 | 29 | 0 | — | 0 | 2 |
| `/shopping/mes-commandes` | 12 | 4 | 0 | 23 | 0 | — | 0 | 1 |
| `/shopping/mes-commandes/:code` | 12 | 4 | 0 | 26 | 0 | — | 0 | 1 |
| `/shopping/suivi` | 11 | 4 | 0 | 23 | 0 | — | 0 | 2 |
| `/shopping/favoris` | 12 | 4 | 0 | 23 | 0 | — | 0 | 1 |
| `/shopping/vendre` | 11 | 5 | 0 | 25 | 0 | — | 0 | 2 |
| `/shopping/vendeur` | 13 | 5 | 0 | 30 | 0 | — | 0 | 3 |
| `/shopping/vendeur/produit/:id` | 13 | 5 | 0 | 29 | 0 | — | 0 | 3 |
| `/shopping/agence` | 12 | 4 | 0 | 24 | 0 | — | 0 | 1 |
| `/transport` | 12 | 5 | 0 | 39 | 0 | — | 2 | 1 |
| `/transport/recherche` | 12 | 5 | 0 | 37 | 0 | — | 2 | 1 |
| `/transport/trajet/:id` | 12 | 5 | 0 | 39 | 0 | — | 2 | 1 |
| `/transport/reserver/:id` | 12 | 5 | 0 | 37 | 0 | — | 2 | 2 |
| `/transport/mes-billets` | 12 | 5 | 0 | 37 | 0 | — | 2 | 1 |
| `/transport/mes-billets/:code` | 12 | 5 | 0 | 40 | 0 | — | 3 | 1 |
| `/transport/agence` | 16 | 5 | 0 | 46 | 0 | 3D | 5 | 5 |
| `/transport/colis` | 12 | 5 | 0 | 38 | 0 | — | 2 | 2 |
| `/transport/colis/:id` | 12 | 5 | 0 | 37 | 0 | — | 2 | 2 |
| `/transport/mes-colis` | 12 | 5 | 0 | 37 | 0 | — | 2 | 1 |
| `/restaurant` | 14 | 5 | 0 | 58 | 0 | — | 3 | 3 |
| `/restaurant/recherche` | 14 | 5 | 0 | 53 | 0 | — | 3 | 2 |
| `/restaurant/r/:slug` | 17 | 5 | 0 | 58 | 0 | 3D | 5 | 1 |
| `/restaurant/mes-reservations` | 13 | 5 | 0 | 53 | 0 | — | 4 | 1 |
| `/restaurant/pro` | 17 | 5 | 0 | 61 | 0 | 3D | 3 | 3 |
| `/restaurant/pro/commandes` | 16 | 5 | 0 | 54 | 0 | — | 3 | 1 |
| `/restaurant/pro/avis` | 14 | 5 | 0 | 53 | 0 | — | 3 | 1 |
| `/restaurant/plats` | 15 | 5 | 0 | 55 | 1 | carte | 5 | 2 |
| `/restaurant/panier` | 13 | 5 | 0 | 55 | 0 | — | 3 | 1 |
| `/restaurant/commandes` | 15 | 5 | 0 | 53 | 0 | — | 3 | 1 |
| `/restaurant/commandes/:code` | 15 | 5 | 0 | 53 | 0 | — | 3 | 1 |
| `/tourisme` | 14 | 5 | 0 | 55 | 0 | — | 3 | 2 |
| `/tourisme/recherche` | 14 | 5 | 0 | 52 | 0 | — | 3 | 2 |
| `/tourisme/t/:slug` | 13 | 5 | 0 | 54 | 0 | — | 3 | 1 |
| `/tourisme/mes-reservations` | 13 | 5 | 0 | 52 | 0 | — | 4 | 1 |
| `/tourisme/pro` | 14 | 5 | 0 | 58 | 0 | — | 3 | 3 |
| `/logement` | 13 | 5 | 0 | 63 | 0 | — | 1 | 2 |
| `/logement/recherche` | 13 | 5 | 0 | 54 | 0 | — | 2 | 2 |
| `/logement/s/:slug` | 14 | 5 | 0 | 60 | 0 | 3D | 1 | 1 |
| `/logement/reserver/:slug` | 12 | 6 | 0 | 53 | 0 | — | 1 | 2 |
| `/logement/mes-sejours` | 13 | 5 | 0 | 51 | 0 | — | 1 | 1 |
| `/logement/mes-sejours/:code` | 13 | 5 | 0 | 57 | 0 | — | 2 | 2 |
| `/logement/favoris` | 13 | 5 | 0 | 51 | 0 | — | 1 | 1 |
| `/logement/hote-profil/:id` | 12 | 5 | 0 | 50 | 0 | — | 1 | 1 |
| `/logement/hote` | 15 | 5 | 0 | 66 | 0 | — | 3 | 3 |
| `/logement/hote/logement/:id` | 16 | 5 | 0 | 56 | 0 | — | 2 | 2 |
| `/bienvenue` | 4 | 2 | 0 | 18 | 0 | — | 0 | 0 |
| `/confidentialite` | 6 | 3 | 0 | 10 | 0 | — | 0 | 0 |
| `/conditions` | 6 | 3 | 0 | 10 | 0 | — | 0 | 0 |
| `/*` | 2 | 2 | 0 | 2 | 0 | — | 0 | 0 |

## 5. Composants par dossier

| Dossier | Fichiers | Animations | Responsive | Sombre | Lignes |
|---|---|---|---|---|---|
| `.` | 3 | 0 | 0 | 0 | 354 |
| `components/admin` | 24 | 1 | 17 | 2 | 4903 |
| `components/agents` | 3 | 0 | 2 | 0 | 151 |
| `components/app` | 12 | 2 | 7 | 0 | 901 |
| `components/art` | 3 | 0 | 0 | 0 | 643 |
| `components/auth` | 4 | 3 | 1 | 0 | 198 |
| `components/chatbot` | 1 | 1 | 1 | 0 | 209 |
| `components/dashboard` | 13 | 1 | 9 | 1 | 1206 |
| `components/detail` | 3 | 3 | 1 | 0 | 164 |
| `components/layout` | 3 | 2 | 1 | 1 | 440 |
| `components/learning` | 6 | 3 | 2 | 0 | 800 |
| `components/lodge` | 7 | 1 | 5 | 1 | 651 |
| `components/money` | 7 | 0 | 5 | 0 | 367 |
| `components/money/r` | 6 | 0 | 4 | 0 | 612 |
| `components/qr` | 1 | 0 | 0 | 1 | 25 |
| `components/restaurant` | 10 | 0 | 6 | 1 | 819 |
| `components/sections` | 23 | 17 | 15 | 0 | 3302 |
| `components/services` | 3 | 2 | 2 | 0 | 468 |
| `components/services/showcases` | 2 | 2 | 2 | 0 | 663 |
| `components/shop` | 5 | 1 | 3 | 1 | 478 |
| `components/support` | 2 | 0 | 0 | 0 | 135 |
| `components/tourism` | 2 | 0 | 2 | 1 | 186 |
| `components/transport` | 6 | 1 | 5 | 3 | 1276 |
| `components/ui` | 19 | 6 | 4 | 0 | 1186 |
| `context` | 7 | 2 | 0 | 0 | 594 |
| `data` | 9 | 0 | 0 | 0 | 1351 |
| `hooks` | 1 | 0 | 0 | 0 | 69 |
| `i18n` | 15 | 0 | 0 | 0 | 4446 |
| `lib` | 22 | 0 | 0 | 0 | 2054 |
| `pages` | 19 | 12 | 15 | 0 | 4753 |
| `pages/app` | 4 | 1 | 2 | 0 | 459 |
| `pages/auth` | 6 | 3 | 0 | 0 | 835 |
| `pages/learning` | 8 | 5 | 8 | 0 | 1649 |
| `pages/lodge` | 12 | 1 | 12 | 6 | 2331 |
| `pages/money` | 5 | 0 | 2 | 0 | 447 |
| `pages/qr` | 2 | 0 | 1 | 0 | 253 |
| `pages/resto` | 11 | 0 | 7 | 2 | 1699 |
| `pages/shop` | 14 | 2 | 14 | 8 | 2194 |
| `pages/tour` | 6 | 0 | 5 | 0 | 730 |
| `pages/transport` | 10 | 0 | 10 | 5 | 888 |
| `three` | 4 | 0 | 1 | 0 | 560 |
| `three/models` | 5 | 0 | 0 | 0 | 949 |

Détail fichier par fichier : `docs/m3/data/vite-inventory.json`.

## 6. Limites de l'inventaire
- Analyse **statique** (motifs de code) : les compteurs indiquent la présence d'une fonctionnalité, pas son nombre d'occurrences visibles.
- Les images distantes ou générées à l'exécution ne sont pas comptées.
- Les variantes de langue sont celles de `translations.js` (FR/EN).
