# HCOMPANY — Matrice des titres et métadonnées Next.js (D-M2-07)

Date : 3 décembre 2026 · Périmètre : les **94 pages** du manifeste M2 · Statut : **proposition à valider par le propriétaire avant toute application** (rien n'est appliqué dans le code).

Règle suivie : **aucun contenu métier n'est inventé**. Tous les titres et descriptions proposés sont ceux déjà présents dans l'application Vite (`translations.js` → `meta.*`, associés aux routes par `HeadManager.jsx` → `ROUTE_META`, et `usePageMeta` dans les pages). Ce qui n'existe pas est marqué **MANQUANT**.

## 1. Comment Vite gère les métadonnées aujourd'hui

- `HeadManager` (client) met à jour, à chaque navigation : `document.title` (`titre + " · H-Company"`, sauf accueil), `description`, `og:title`, `og:description`, `og:type=website`, `og:site_name=H-Company`, `og:url`, `og:locale` (`fr_FR` / `en_US`), `twitter:card=summary`, `twitter:title`, `twitter:description`, et `link rel=canonical` (= URL complète courante, requête incluse).
- 51 clés FR `meta.*` existent (les textes anglais sont dans un second bloc `meta`). `usePageMeta` précise le titre une fois les données chargées (cours, produit, logement, partenaire…).
- `index.html` ne contient qu'un titre, une description et `theme-color` : **ni `og:image`, ni `twitter:image`, ni `robots.txt`, ni sitemap** (aucun dans `public/`).
- Tout est posé **côté navigateur** : un robot ou un aperçu de lien qui n'exécute pas le JavaScript ne voit que les balises de `index.html`. Next.js (`metadata` / `generateMetadata`) permettra de les rendre côté serveur.

## 2. Synthèse

| Catégorie | Pages | Signification |
|---|---|---|
| **A** — titre et description Vite existants | 58 | reprise à l'identique (FR) ; certaines précisées par une donnée dynamique |
| **B** — titre seulement (`usePageMeta`), description absente | 34 | aucune clé `ROUTE_META` : description à fournir |
| **C** — ni titre ni description | 2 | Vite affiche « Page introuvable » sur une page valide : **défaut existant** à corriger |
| **Total** | **94** | |

Modules concernés par B et C (aucune clé `ROUTE_META`) : `restaurant` (11), `app` (6), `tourisme` (5), `money` (4), `transport` (3), `infos` (1), `demande-partenariat` (1), `connexion-qr` (1), `scanner` (1), `qr` (1), `oauth-callback` (1), `shopping` (1).

## 3. Modèle Open Graph proposé (identique à Vite, rendu côté serveur)

| Balise | Valeur proposée | Source |
|---|---|---|
| `og:title` / `twitter:title` | titre de la page (avec suffixe) | existant |
| `og:description` / `twitter:description` | description de la page | existant |
| `og:type` | `website` | existant |
| `og:site_name` | `H-Company` | existant |
| `og:locale` | `fr_FR` (voir §5, question 2) | existant |
| `og:url` / canonical | URL **sans requête** (Vite y met la requête) | modification proposée |
| `twitter:card` | `summary` | existant |
| `og:image` / `twitter:image` | **MANQUANT** (aucune image de partage dans le dépôt) | à fournir |

## 4. Matrice par page

Catégories : A / B / C (voir §2). « Indexation » = proposition pour la production (la preview reste `noindex` globalement). Description « MANQUANTE » = à fournir par le propriétaire.

### Module `infos` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/infos` | C | MANQUANT | MANQUANTE | aucune | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` ni `usePageMeta` : Vite affiche « Page introuvable » sur une page valide — titre et description à fournir |

### Module `dashboard` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/dashboard` | A | Espace partenaire · H-Company | Suivez votre candidature, votre contrat et vos applications au sein du réseau H-Company. | clé `meta.dashboard` | modèle §3 | noindex | — |

### Module `app` (6)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/app` | B | Mon espace · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/app/money` | B | H-Money · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/app/factures` | B | Factures · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/app/transport` | B | Bus sur la carte · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/app/colis` | B | Colis sur la carte · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/app/logement` | B | Logements sur la carte · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |

### Module `money` (4)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/money/facture/:code` | B | Facture H-Money · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/money` | B | H-Money · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/money/demande/:code` | B | Demande H-Money · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/money/agent` | B | Agent H-Money · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |

### Module `demande-partenariat` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/demande-partenariat` | B | Demande de partenariat · H-Company | MANQUANTE | `usePageMeta` littéral | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |

### Module `settings` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/settings` | A | Gérer mon compte · H-Company | Modifiez vos informations personnelles et vos préférences de compte H-Company. | clé `meta.settings` | modèle §3 | noindex | — |

### Module `compte` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/compte` | A | Gérer mon compte · H-Company | Modifiez vos informations personnelles et vos préférences de compte H-Company. | clé `meta.settings` | modèle §3 | noindex | — |

### Module `admin` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/admin` | A | Espace admin · H-Company | Gestion des candidatures partenaires, des abonnements et des agents H-Company. | clé `meta.admin` | modèle §3 | noindex | — |

### Module `agent` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/agent` | A | Espace agent · H-Company | File de revue des candidatures partenaires H-Company. | clé `meta.agent` | modèle §3 | noindex | — |

### Module `services` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/services/:slug` | A | Nos services · H-Company | Découvrez les services du réseau H-Company : transport, argent, restauration, apprentissage et plus. | clé `meta.services` | modèle §3 | index (à valider) | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |

### Module `h` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/h/:slug` | A | Nos services · H-Company | Découvrez les services du réseau H-Company : transport, argent, restauration, apprentissage et plus. | clé `meta.services` | modèle §3 | index (à valider) | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |

### Module `formations` (7)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/formations` | A | H-Learning · H-Company | Vidéos de formation gratuites et inscription aux formations en présentiel H-Learning. | clé `meta.formations` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/formations/inscription` | A | Inscription au présentiel · H-Company | Inscrivez-vous à une formation en présentiel H-Learning : nous vous contactons pour les dates et le lieu. | clé `meta.inscriptionFormation` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/formations/bouquets` | A | Bouquets H-Learning · H-Company | Individuel, Pro ou Équipe : formation en présentiel et cours exclusifs, payables par mobile money. | clé `meta.bouquetsFormation` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/formations/bouquets/:code/paiement` | A | Paiement du bouquet · H-Company | Payez votre bouquet H-Learning par Zamtel, MTN ou Airtel Money. | clé `meta.paiementBouquet` | modèle §3 | noindex | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |
| `/formations/mon-bouquet` | A | Mon bouquet · H-Company | Votre bouquet H-Learning, vos places et vos paiements. | clé `meta.monBouquet` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/formations/:id` | A | Formation H-Learning · H-Company | Détail d'une formation proposée par H-Learning, le pôle apprentissage du réseau H-Company. | clé `meta.cours` | modèle §3 | index (à valider) | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |
| `/formations/:id/regarder/:lessonId` | A | Formation H-Learning · H-Company | Détail d'une formation proposée par H-Learning, le pôle apprentissage du réseau H-Company. | clé `meta.cours` | modèle §3 | noindex | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |

### Module `partenaires` (3)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/partenaires/h-learning` | A | Nos partenaires · H-Company | Découvrez les agences partenaires du réseau H-Company. | clé `meta.partenaires` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/partenaires/u-study` | A | Nos partenaires · H-Company | Découvrez les agences partenaires du réseau H-Company. | clé `meta.partenaires` | modèle §3 | index (à valider) | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |
| `/partenaires/:slug` | A | Nos partenaires · H-Company | Découvrez les agences partenaires du réseau H-Company. | clé `meta.partenaires` | modèle §3 | index (à valider) | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |

### Module `connexion` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/connexion` | A | Se connecter · H-Company | Connectez-vous à votre compte H-Company. | clé `meta.connexion` | modèle §3 | noindex | — |

### Module `connexion-qr` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/connexion-qr` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |

### Module `scanner` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/scanner` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |

### Module `qr` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/qr/:code` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |

### Module `creer-un-compte` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/creer-un-compte` | A | Créer un compte · H-Company | Créez votre compte H-Company en quelques instants. | clé `meta.creerCompte` | modèle §3 | noindex | — |

### Module `verifier` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/verifier` | A | Vérification · H-Company | Vérifiez votre compte H-Company par code. | clé `meta.verifier` | modèle §3 | noindex | — |

### Module `mot-de-passe-oublie` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/mot-de-passe-oublie` | A | Mot de passe oublié · H-Company | Réinitialisez le mot de passe de votre compte H-Company. | clé `meta.motDePasseOublie` | modèle §3 | noindex | — |

### Module `nouveau-mot-de-passe` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/nouveau-mot-de-passe` | A | Nouveau mot de passe · H-Company | Choisissez un nouveau mot de passe pour votre compte H-Company. | clé `meta.nouveauMotDePasse` | modèle §3 | noindex | — |

### Module `oauth-callback` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/oauth-callback` | C | MANQUANT | MANQUANTE | aucune | modèle §3 | noindex | Aucune clé `ROUTE_META` ni `usePageMeta` : Vite affiche « Page introuvable » sur une page valide — titre et description à fournir |

### Module `paiement` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/paiement/:offerId` | A | Paiement · H-Company | Finalisez le paiement de votre offre H-Company. | clé `meta.paiement` | modèle §3 | noindex | — |

### Module `interpretation` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/interpretation` | A | H-Interprétation · H-Company | Service d'interprétation et de traduction du réseau H-Company. | clé `meta.interpretation` | modèle §3 | index (à valider) | — |

### Module `shopping` (15)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/shopping` | A | H-Shopping — la marketplace du réseau · H-Company | Achetez auprès de boutiques vérifiées, payez par mobile money et recevez votre colis en agence ou à domicile. | clé `meta.shopping` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/accueil` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/shopping/produits` | A | Produits — H-Shopping · H-Company | Parcourez tous les produits des boutiques H-Shopping : mode, maison, électronique, alimentation, artisanat. | clé `meta.shoppingProduits` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/produit/:id` | A | Produit — H-Shopping · H-Company | Fiche produit H-Shopping : photos, options, avis et livraison par le réseau H-Company. | clé `meta.shoppingProduit` | modèle §3 | index (à valider) | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |
| `/shopping/boutique/:slug` | A | Boutique — H-Shopping · H-Company | Vitrine d'une boutique partenaire H-Shopping. | clé `meta.shoppingBoutique` | modèle §3 | index (à valider) | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |
| `/shopping/panier` | A | Panier — H-Shopping · H-Company | Votre panier H-Shopping. | clé `meta.shoppingPanier` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/commande` | A | Commande — H-Shopping · H-Company | Finalisez votre commande : livraison, paiement mobile money sécurisé. | clé `meta.shoppingCommande` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/mes-commandes` | A | Mes commandes — H-Shopping · H-Company | Suivez vos commandes et confirmez la réception. | clé `meta.shoppingCommandes` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/mes-commandes/:code` | A | Mes commandes — H-Shopping · H-Company | Suivez vos commandes et confirmez la réception. | clé `meta.shoppingCommandes` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/suivi` | A | Suivre un colis — H-Shopping · H-Company | Suivez votre colis avec le numéro de commande et votre téléphone. | clé `meta.shoppingSuivi` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/favoris` | A | Mes favoris — H-Shopping · H-Company | Les produits que vous avez mis de côté. | clé `meta.shoppingFavoris` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/vendre` | A | Vendre sur H-Shopping · H-Company | Ouvrez votre boutique en ligne en quelques minutes : paiement mobile money, livraison par le réseau, commission sur les ventes uniquement. | clé `meta.shoppingVendre` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/vendeur` | A | Espace vendeur — H-Shopping · H-Company | Gérez votre boutique, vos produits, vos commandes et vos retraits. | clé `meta.shoppingVendeur` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/vendeur/produit/:id` | A | Espace vendeur — H-Shopping · H-Company | Gérez votre boutique, vos produits, vos commandes et vos retraits. | clé `meta.shoppingVendeur` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/shopping/agence` | A | Espace agence — H-Shopping · H-Company | Réceptionnez et remettez les colis H-Shopping. | clé `meta.shoppingAgence` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |

### Module `transport` (10)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/transport` | A | H-Transport — Billets de bus en ligne · H-Company | Comparez les départs, choisissez votre siège et payez en mobile money. Votre paiement est protégé jusqu'au départ. | clé `meta.transport` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/transport/recherche` | A | Rechercher un bus — H-Transport · H-Company | Filtrez par trajet, date, prix et confort. | clé `meta.transportRecherche` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/transport/trajet/:id` | A | Départ — H-Transport · H-Company | Horaires, arrêts, équipements et plan des sièges. | clé `meta.transportTrajet` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/transport/reserver/:id` | A | Réserver — H-Transport · H-Company | Confirmez vos passagers et payez en mobile money. | clé `meta.transportReserver` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/transport/mes-billets` | A | Mes billets — H-Transport · H-Company | Retrouvez vos billets QR, annulez ou signalez un problème. | clé `meta.transportBillets` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/transport/mes-billets/:code` | A | Mes billets — H-Transport · H-Company | Retrouvez vos billets QR, annulez ou signalez un problème. | clé `meta.transportBillets` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/transport/agence` | A | Espace agence — H-Transport · H-Company | Publiez vos départs, scannez les billets et suivez vos revenus. | clé `meta.transportAgence` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/transport/colis` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/transport/colis/:id` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/transport/mes-colis` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |

### Module `restaurant` (11)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/restaurant` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/recherche` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/r/:slug` | B | Dynamique (donnée) | MANQUANTE | `usePageMeta` dynamique | modèle §3 (titre dynamique) | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/mes-reservations` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/pro` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/pro/commandes` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/pro/avis` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/plats` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/panier` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/commandes` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/restaurant/commandes/:code` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |

### Module `tourisme` (5)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/tourisme` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/tourisme/recherche` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/tourisme/t/:slug` | B | Dynamique (donnée) | MANQUANTE | `usePageMeta` dynamique | modèle §3 (titre dynamique) | index (à valider) | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/tourisme/mes-reservations` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |
| `/tourisme/pro` | B | À extraire du dictionnaire i18n | MANQUANTE | `usePageMeta` i18n | modèle §3 | noindex | Aucune clé `ROUTE_META` : Vite affiche la description « Cette page n'existe pas ou a été déplacée. » (repli `notFound`) — description à fournir |

### Module `logement` (10)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/logement` | A | H-Logement — Lodges et appartements · H-Company | Trouvez et réservez un lodge, un appartement ou une maison d'hôtes. Paiement protégé jusqu'à votre arrivée. | clé `meta.logement` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/logement/recherche` | A | Rechercher un logement — H-Logement · H-Company | Filtrez par ville, dates, prix et équipements. | clé `meta.logementRecherche` | modèle §3 | index (à valider) | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/logement/s/:slug` | A | Logement — H-Logement · H-Company | Photos, disponibilités, avis et réservation en ligne. | clé `meta.logementFiche` | modèle §3 | index (à valider) | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |
| `/logement/reserver/:slug` | A | Réserver — H-Logement · H-Company | Confirmez votre séjour et payez en mobile money. | clé `meta.logementReserver` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/logement/mes-sejours` | A | Mes séjours — H-Logement · H-Company | Suivez vos réservations, contactez votre hôte, laissez un avis. | clé `meta.logementSejours` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/logement/mes-sejours/:code` | A | Mes séjours — H-Logement · H-Company | Suivez vos réservations, contactez votre hôte, laissez un avis. | clé `meta.logementSejours` | modèle §3 | noindex | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |
| `/logement/favoris` | A | Mes favoris — H-Logement · H-Company | Retrouvez les logements que vous avez aimés. | clé `meta.logementFavoris` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/logement/hote-profil/:id` | A | Hôte — H-Logement · H-Company | Profil de l'hôte et ses logements. | clé `meta.logementHote` | modèle §3 | index (à valider) | Titre/description remplacés par la donnée chargée (usePageMeta) : requiert `generateMetadata` côté serveur (lecture backend) |
| `/logement/hote` | A | Espace hôte — H-Logement · H-Company | Publiez vos logements, gérez réservations, calendrier et revenus. | clé `meta.logementHeberger` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |
| `/logement/hote/logement/:id` | A | Espace hôte — H-Logement · H-Company | Publiez vos logements, gérez réservations, calendrier et revenus. | clé `meta.logementHeberger` | modèle §3 | noindex | Titre précisé par le dictionnaire i18n de la page (valeur FR à extraire) |

### Module `bienvenue` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/bienvenue` | A | Bienvenue · H-Company | Personnalisez votre expérience H-Company. | clé `meta.bienvenue` | modèle §3 | noindex | — |

### Module `confidentialite` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/confidentialite` | A | Politique de confidentialité · H-Company | Comment H-Company collecte, utilise et protège vos données. | clé `meta.confidentialite` | modèle §3 | index (à valider) | — |

### Module `conditions` (1)

| Route | Cat. | Titre proposé (FR) | Description proposée (FR) | Source | Open Graph | Indexation | Informations manquantes / confirmation |
|---|---|---|---|---|---|---|---|
| `/conditions` | A | Conditions d'utilisation · H-Company | Les conditions d'utilisation du réseau H-Company. | clé `meta.conditions` | modèle §3 | index (à valider) | — |

## 5. Questions au propriétaire

1. **Pages B et C** : fournir (ou valider) un titre et une description pour chaque page concernée ; le repli actuel de Vite (« Page introuvable ») ne doit pas être reproduit.
2. **Langue** : Vite choisit fr/en côté client. En Next.js, les métadonnées serveur exigent une stratégie explicite (cookie, préfixe d'URL `/en`, ou français seul pour le référencement). Cette décision relève de M3 (provider Langue) ; la matrice ne fournit que le français.
3. **Image de partage** : fournir une image Open Graph (format conseillé 1200×630) ou confirmer l'absence d'image.
4. **Pages dynamiques** (produit, boutique, logement, restaurant, cours, partenaire…) : confirmer que les titres issus des données doivent être rendus côté serveur (`generateMetadata`, avec lecture du backend), ce qui a un effet sur le référencement et sur la charge backend.
5. **Indexation en production** : valider « index » pour les pages publiques et « noindex » pour les pages privées/admin ; la matrice d'accès (document séparé) n'est pas encore approuvée, donc la colonne Indexation est elle aussi provisoire.
6. **Canonical** : confirmer l'URL sans paramètres de requête.
7. **Suffixe** « · H-Company » : confirmer son maintien (sauf accueil).

*Document produit par script à partir de `HeadManager.jsx`, `translations.js` et des pages Vite ; aucune valeur n'a été inventée.*