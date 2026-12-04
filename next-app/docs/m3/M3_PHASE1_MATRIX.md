# M3 Phase 1 — Matrice de correspondance Vite → Next.js

Généré le 4 décembre 2026 à partir de `routes-manifest.js` (inventaire de `src/App.jsx`) et des vérifications navigateur.

Légende — **Reproduit** : composant Vite repris tel quel (via adaptateurs) et vérifié en navigateur. **Aperçu** : maquette fictive clairement étiquetée (aucune session, aucune donnée privée).

| # | Route Vite | Route Next | Accès (provisoire M2) | Source Vite | Implémentation Next | Rendu initial | Statut |
|---|---|---|---|---|---|---|---|
| 1 | `/infos` | `/infos` | public | `pages/Home.jsx` | Portage fidèle du composant Vite | Serveur (écran d'intro seulement) + client | Reproduit |
| 2 | `/dashboard` | `/dashboard` | partner | `pages/PartnerDashboard.jsx` | Aperçu de conception (gabarit) | Serveur (gabarit) | Aperçu (rôle spécifique préservé) |
| 3 | `/app` | `/app` | public | `pages/app/AppHome.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 4 | `/app/money` | `/app/money` | private | `pages/money/MoneyHome.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 5 | `/app/factures` | `/app/factures` | private | `pages/money/Invoices.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 6 | `/app/transport` | `/app/transport` | public | `pages/app/TransportMap.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 7 | `/app/colis` | `/app/colis` | public | `pages/app/ColisMap.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 8 | `/app/logement` | `/app/logement` | public | `pages/app/LogementMap.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 9 | `/money/facture/:code` | `/money/facture/:code` | private | `pages/money/InvoicePay.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 10 | `/money` | `/money` | private | `pages/money/MoneyHome.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 11 | `/money/demande/:code` | `/money/demande/:code` | private | `pages/money/MoneyRequestPay.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 12 | `/money/agent` | `/money/agent` | private | `pages/money/MoneyAgent.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 13 | `/demande-partenariat` | `/demande-partenariat` | private | `pages/PartnerApply.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 14 | `/settings` | `/settings` | private | `pages/Settings.jsx` | Aperçu de conception (gabarit) | Serveur (gabarit) | Aperçu (rôle spécifique préservé) |
| 15 | `/compte` | `/compte` | private | `pages/Account.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 16 | `/admin` | `/admin` | admin | `pages/AdminDashboard.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 17 | `/agent` | `/agent` | agent | `pages/AgentDashboard.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 18 | `/services/:slug` | `/services/:slug` | public | `pages/ServiceDetail.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 19 | `/h/:slug` | `/h/:slug` | public | `pages/HServicePage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 20 | `/formations` | `/formations` | public | `pages/learning/LearningHub.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 21 | `/formations/inscription` | `/formations/inscription` | private | `pages/learning/InPersonRegistration.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 22 | `/formations/bouquets` | `/formations/bouquets` | public | `pages/learning/PlansPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 23 | `/formations/bouquets/:code/paiement` | `/formations/bouquets/:code/paiement` | private | `pages/learning/Checkout.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 24 | `/formations/mon-bouquet` | `/formations/mon-bouquet` | private | `pages/learning/MySubscription.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 25 | `/formations/:id` | `/formations/:id` | public | `pages/learning/CourseDetail.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 26 | `/formations/:id/regarder/:lessonId` | `/formations/:id/regarder/:lessonId` | private | `pages/learning/CoursePlayer.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 27 | `/partenaires/h-learning` | `/partenaires/h-learning` | public | `pages/learning/LearningHub.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 28 | `/partenaires/u-study` | `/partenaires/u-study` | public | `pages/learning/UstudyPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 29 | `/partenaires/:slug` | `/partenaires/:slug` | public | `pages/PartnerDetail.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 30 | `/connexion` | `/connexion` | public | `pages/auth/SignIn.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 31 | `/connexion-qr` | `/connexion-qr` | public | `pages/qr/QrLogin.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 32 | `/scanner` | `/scanner` | private | `pages/qr/QrScan.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 33 | `/qr/:code` | `/qr/:code` | private | `pages/qr/QrScan.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 34 | `/creer-un-compte` | `/creer-un-compte` | public | `pages/auth/Register.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 35 | `/verifier` | `/verifier` | public | `pages/auth/VerifyOtp.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 36 | `/mot-de-passe-oublie` | `/mot-de-passe-oublie` | public | `pages/auth/ForgotPassword.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 37 | `/nouveau-mot-de-passe` | `/nouveau-mot-de-passe` | public | `pages/auth/NewPassword.jsx` | Aperçu de conception (gabarit) | Serveur (gabarit) | Aperçu (rôle spécifique préservé) |
| 38 | `/oauth-callback` | `/oauth-callback` | public | `pages/auth/OAuthCallback.jsx` | Aperçu de conception (gabarit) | Serveur (gabarit) | Aperçu (rôle spécifique préservé) |
| 39 | `/paiement/:offerId` | `/paiement/:offerId` | private | `pages/Payment.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 40 | `/interpretation` | `/interpretation` | public | `pages/InterpretationDetail.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 41 | `/shopping` | `/shopping` | public | `pages/shop/ShopCatalog.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 42 | `/shopping/accueil` | `/shopping/accueil` | public | `pages/shop/ShopHome.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 43 | `/shopping/produits` | `/shopping/produits` | public | `pages/shop/ShopCatalog.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 44 | `/shopping/produit/:id` | `/shopping/produit/:id` | public | `pages/shop/ProductPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 45 | `/shopping/boutique/:slug` | `/shopping/boutique/:slug` | public | `pages/shop/ShopStore.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 46 | `/shopping/panier` | `/shopping/panier` | public | `pages/shop/CartPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 47 | `/shopping/commande` | `/shopping/commande` | private | `pages/shop/ShopCheckout.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 48 | `/shopping/mes-commandes` | `/shopping/mes-commandes` | private | `pages/shop/MyOrders.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 49 | `/shopping/mes-commandes/:code` | `/shopping/mes-commandes/:code` | private | `pages/shop/OrderDetail.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 50 | `/shopping/suivi` | `/shopping/suivi` | public | `pages/shop/TrackPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 51 | `/shopping/favoris` | `/shopping/favoris` | private | `pages/shop/FavoritesPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 52 | `/shopping/vendre` | `/shopping/vendre` | private | `pages/shop/SellerStart.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 53 | `/shopping/vendeur` | `/shopping/vendeur` | private | `pages/shop/SellerDashboard.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 54 | `/shopping/vendeur/produit/:id` | `/shopping/vendeur/produit/:id` | private | `pages/shop/ProductEditor.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 55 | `/shopping/agence` | `/shopping/agence` | private | `pages/shop/AgencyDesk.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 56 | `/transport` | `/transport` | public | `pages/transport/TransportHome.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 57 | `/transport/recherche` | `/transport/recherche` | public | `pages/transport/TransportSearch.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 58 | `/transport/trajet/:id` | `/transport/trajet/:id` | public | `pages/transport/TripPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 59 | `/transport/reserver/:id` | `/transport/reserver/:id` | private | `pages/transport/TransportBook.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 60 | `/transport/mes-billets` | `/transport/mes-billets` | private | `pages/transport/MyTickets.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 61 | `/transport/mes-billets/:code` | `/transport/mes-billets/:code` | private | `pages/transport/TicketDetail.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 62 | `/transport/agence` | `/transport/agence` | private | `pages/transport/OperatorApp.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 63 | `/transport/colis` | `/transport/colis` | public | `pages/transport/CargoHome.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 64 | `/transport/colis/:id` | `/transport/colis/:id` | public | `pages/transport/CargoBook.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 65 | `/transport/mes-colis` | `/transport/mes-colis` | private | `pages/transport/MyCargo.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 66 | `/restaurant` | `/restaurant` | public | `pages/resto/RestoHome.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 67 | `/restaurant/recherche` | `/restaurant/recherche` | public | `pages/resto/RestoSearch.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 68 | `/restaurant/r/:slug` | `/restaurant/r/:slug` | public | `pages/resto/RestoPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 69 | `/restaurant/mes-reservations` | `/restaurant/mes-reservations` | private | `pages/resto/MyReservations.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 70 | `/restaurant/pro` | `/restaurant/pro` | private | `pages/resto/RestoPro.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 71 | `/restaurant/pro/commandes` | `/restaurant/pro/commandes` | private | `pages/resto/SellerOrders.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 72 | `/restaurant/pro/avis` | `/restaurant/pro/avis` | private | `pages/resto/SellerReviews.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 73 | `/restaurant/plats` | `/restaurant/plats` | public | `pages/resto/RestoDishes.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 74 | `/restaurant/panier` | `/restaurant/panier` | private | `pages/resto/RestoCart.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 75 | `/restaurant/commandes` | `/restaurant/commandes` | private | `pages/resto/MyOrders.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 76 | `/restaurant/commandes/:code` | `/restaurant/commandes/:code` | public | `pages/resto/MyOrders.jsx (export OrderDetail)` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 77 | `/tourisme` | `/tourisme` | public | `pages/tour/TourismHome.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 78 | `/tourisme/recherche` | `/tourisme/recherche` | public | `pages/tour/TourSearch.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 79 | `/tourisme/t/:slug` | `/tourisme/t/:slug` | public | `pages/tour/TourPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 80 | `/tourisme/mes-reservations` | `/tourisme/mes-reservations` | private | `pages/tour/MyTourBookings.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 81 | `/tourisme/pro` | `/tourisme/pro` | private | `pages/tour/TourPro.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 82 | `/logement` | `/logement` | public | `pages/lodge/LodgeHome.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 83 | `/logement/recherche` | `/logement/recherche` | public | `pages/lodge/LodgeSearch.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 84 | `/logement/s/:slug` | `/logement/s/:slug` | public | `pages/lodge/PropertyPage.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 85 | `/logement/reserver/:slug` | `/logement/reserver/:slug` | private | `pages/lodge/LodgeBook.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 86 | `/logement/mes-sejours` | `/logement/mes-sejours` | private | `pages/lodge/MyTrips.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 87 | `/logement/mes-sejours/:code` | `/logement/mes-sejours/:code` | private | `pages/lodge/TripDetail.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 88 | `/logement/favoris` | `/logement/favoris` | private | `pages/lodge/LodgeFavorites.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 89 | `/logement/hote-profil/:id` | `/logement/hote-profil/:id` | public | `pages/lodge/HostPublic.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 90 | `/logement/hote` | `/logement/hote` | private | `pages/lodge/HostApp.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 91 | `/logement/hote/logement/:id` | `/logement/hote/logement/:id` | private | `pages/lodge/PropertyEditor.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 92 | `/bienvenue` | `/bienvenue` | private | `pages/Onboarding.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 93 | `/confidentialite` | `/confidentialite` | public | `pages/PrivacyPolicy.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |
| 94 | `/conditions` | `/conditions` | public | `pages/TermsOfService.jsx` | Portage fidèle du composant Vite | Client uniquement | Reproduit |

**94 pages** (dont 4 aperçus) ; **4 redirections** (next.config) ; routes techniques/coques : `/`, `/app`.

## Redirections conservées

| Vite | Next |
|---|---|
| `/partenaires` | `/infos` |
| `/cours/:id` | `/formations/:id` |
| `/formation-equipe` | `/formations/bouquets?plan=equipe#equipe` |
| `/logement/quartier` | `/app/logement` |

## Éléments reproduits
- **94 routes** répondent en navigateur sans erreur de console (hors tuiles OpenStreetMap, voir réserves) ; les pages privées affichent l'état sans session produit par le composant Vite (invitation à se connecter, message ou chargement).
- En-têtes, menus, pieds de page, sections d'accueil, cartes de service, formulaires, listes, fiches, tableaux de bord, lecteur de cours, cartes (Leaflet), visionneuses 3D, mode sombre, FR/EN : repris des composants Vite (303 fichiers copiés dans `src/port/`).
- Éléments globaux d'`App.jsx` : HeadManager (titres), ScrollToTop, bandeau cookies, assistant Avila (Chatbot), bannière promotionnelle flottante (FloatingPromo). Les actions réseau de ces éléments échouent proprement (« non branché »).
- Coque `/app` (AppShell + Outlet) et pages `/app/*`.
- Pages légales et 404 (`pages/NotFound.jsx` est portée ; la page 404 Next reste celle de la fondation M2).

## Éléments modifiés (volontairement)
| Élément | Différence | Justification |
|---|---|---|
| Données | Toutes les requêtes API sont neutralisées : listes vides, chargements, messages « non branché » | Phase 1 = visuel ; aucune donnée réelle ni écriture |
| Session | Aucun utilisateur ; pages privées sur l'état déconnecté | Décision sur les aperçus : pas de session réelle |
| `/dashboard`, `/settings`, `/nouveau-mot-de-passe`, `/oauth-callback` | Aperçu fictif étiqueté au lieu de la page Vite | Voir traitement individuel dans le rapport |
| Langue au premier rendu | Toujours FR au premier rendu, puis langue réelle (cookie ou navigateur) après montage | Évite l'erreur d'hydratation ; léger flash possible pour les visiteurs EN |
| Détection du pays | Appel `/api/geo` supprimé ; fuseau horaire seul | Aucun appel réseau en Phase 1 |
| Photos de service | Illustration de marque (aucune requête 404) | Aucune photo sous licence vérifiée disponible (voir `public/images/PHOTOS.md`) |
| Bannière « Aperçu hors ligne · données fictives » | Ajoutée sur les pages portées | Étiquetage honnête des états hors ligne |
| Rendu | Pages portées en rendu client ; accueil en rendu serveur partiel | Voir `SSR_SEO_ANALYSIS.md` |

## Éléments manquants ou non reproduits
| Élément | Statut | Justification |
|---|---|---|
| Route `/` (RootGate : redirection selon session) | Page technique temporaire | Requiert une session réelle ; décision du propriétaire en attente |
| `main.jsx`, `dev3d.jsx` | Non repris | Point d'entrée Vite / outil de développement |
| Authentification réelle, OAuth, réinitialisation par e-mail | Non fonctionnels | Interdits en Phase 1 |
| Paiements, virements, réservations, envois, téléversements | Non fonctionnels (boutons/échecs « non branché ») | Interdits en Phase 1 |
| Données réelles (catalogues, commandes, profils) | Absentes | Pas de backend branché |
| Photos réelles des services | Absentes (idem Vite, qui retombe sur l'illustration) | Licences non vérifiables depuis le sandbox |
| Contenus légaux et « À propos » officiels | Texte Vite repris tel quel | Validation juridique du propriétaire requise |
