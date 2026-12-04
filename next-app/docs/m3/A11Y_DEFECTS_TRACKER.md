# Suivi des défauts d'accessibilité hérités de Vite (D-03)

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
