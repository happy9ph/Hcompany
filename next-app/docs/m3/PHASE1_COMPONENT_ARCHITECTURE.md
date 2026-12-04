# M3 · Phase 1 — Architecture des composants (Next.js)

Périmètre : interface uniquement. Aucune logique métier, aucun appel réseau, aucune session, aucun paiement. Toutes les données affichées sont **fictives** (`src/lib/mock.js`) et signalées « Données fictives ».

## Couches

| Couche | Emplacement | Rôle |
|---|---|---|
| Jetons de marque | `src/app/globals.css` (`@theme`, `.dark`) | Couleurs, polices (Fraunces / Inter), thème sombre — repris de Vite |
| Identité par service | `globals.css` (`[data-service="…"]`), `src/lib/services.js` | Un conteneur pose `--svc`, `--svc-soft`, `--svc-ink`, `--on-svc`, `--svc-accent` ; les composants utilisent `bg-svc`, `text-svc-ink`… : un composant, huit identités (H-Money ardoise, H-Food jaune, H-Stays vert, H-Learning brun, H-Shopping cuivre, H-Transport graphite/or, H-Tourisme sarcelle, marque café) |
| Primitives | `src/components/ui/` | `Button`, `Card`, `Badge`/`DemoBadge`, `Field` (+ `TextInput`, `Select`, `TextArea`, `Check`), `Tabs`, `Chips`, `Data` (`Stat`, `DataTable`, `Steps`, `Timeline`, `Rating`, `KeyValue`, `Media`), `States` (`Skeleton`, `EmptyState`, `ErrorState`, `Alert`), `PageHeader` (`Container`, `Breadcrumb`, `Section`), `Icon` + registre explicite `icons.js` |
| Coques | `src/components/shells/`, `layout/` | Site (en-tête collant, tiroir mobile, pied de page), App (barre latérale + barre d'onglets mobile), Console (barre latérale sombre), Auth (panneau de marque + formulaire) ; `ThemeToggle`, `MobileMenu` |
| Gabarits | `src/components/templates/` | `Hub`, `SearchView`, `Detail`, `FormView`, `ListView`, `ItemView`, `Dashboard`, `Auth`, `AppHome`, `Cart`, `Tracking`, `Legal`, `MapView`, `Player`, `Empty` |
| Spécifications | `src/lib/page-specs.js` | Une entrée par route Vite (94) : gabarit, textes, champs, liens. Données sérialisables (aucune fonction) |
| Rendu | `src/components/PageRenderer.jsx` | Choisit le gabarit, pose `data-service`, affiche le bandeau « Aperçu de conception », conserve `data-access-gate` |

## Règles de Phase 1 appliquées

- **Honnêteté** : tout service non prêt (`ready: false`, soit tous sauf la marque) affiche un bandeau « Aperçu de conception » ; les boutons d'action (payer, réserver, envoyer, se connecter) sont désactivés avec une raison (`disabledReason`, `title`, `aria-disabled`).
- **Pages non publiques** : affichées en aperçu de conception (données fictives). L'attribut `data-access-gate` et la classification provisoire de M2 sont conservés ; la garde réelle reste à brancher avec la session (hors Phase 1).
- **États** : chargement (`Skeleton`), vide (`EmptyState`), erreur (`ErrorState`) disponibles et démontrables dans les gabarits de recherche et de liste (panneau « Aperçu des états »).
- **Accessibilité** : lien d'évitement, `aria-current`, onglets au clavier (flèches), tiroir mobile fermé par Échap, champs étiquetés avec aide/erreur reliées (`aria-describedby`), tableaux avec `scope`, cibles tactiles ≥ 44 px sur écran tactile, respect de `prefers-reduced-motion`.
- **Responsive** : mobile (390 px), tablette (820 px), bureau (1440 px) ; navigation basse sur mobile dans `/app`, tiroir dans le site public.
- **Icônes** : registre explicite (`ui/icons.js`) plutôt que `import *` (poids et erreurs détectées au build ; un test vérifie que chaque icône nommée existe).

## Ce qui n'est PAS fait (volontairement)

Fournisseurs Langue/Région/Utilisateur/Panier/Toast, appels API, upload, OAuth, cartes Leaflet réelles, vidéo réelle, contenu légal officiel, images réelles, chatbot, bandeau cookies, traductions (les textes sont en français, sans mécanisme de langue), métadonnées validées (matrice M2 non appliquée).

## Ajouter ou modifier une page

1. Ajouter/modifier l'entrée dans `page-specs.js` (le test `m3-ui.test.js` vérifie : spécification présente pour chaque route, liens existants, icônes connues, spécifications sérialisables).
2. Créer un nouveau gabarit seulement si aucun des 15 ne convient.
