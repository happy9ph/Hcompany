# Registre des divergences entre `src/port/` (Next.js) et la source Vite (`../src`)

Créé le 4 décembre 2026 (M3 Phase 1, étape 1). **Vite n'est jamais modifié.** `src/port/` contient plus de 300 fichiers copiés de Vite ; ce registre liste tout ce qui diffère **sur le fond**.
Contrôle automatique : `tests/port-divergences.test.js` échoue si un fichier modifié ou ajouté n'est pas listé ici, ou si une ligne ci-dessous ne correspond plus à rien.
Toute nouvelle divergence (par exemple une correction d'accessibilité, D-03) doit être ajoutée ici **avec sa raison** dans le même commit.

## Différences mécaniques tolérées (non listées fichier par fichier)
Environ 250 fichiers ne diffèrent que par : la directive `"use client";` en tête ; l'import du routeur (`react-router-dom` → `@/port/router.jsx`) ; le chargement dynamique côté client des modules réservés au navigateur (Leaflet `MapView`, visionneuses 3D `Viewer3D`/`WalkView`, `TablePlan2D`) via `next/dynamic` avec `ssr: false`. Aucun changement de comportement visible.

## Fichiers de Vite modifiés sur le fond
| Fichier (relatif à `src/port/`) | Nature | Raison | Référence |
|---|---|---|---|
| `lib/api.js` | Remplacé en entier | Aucun appel réseau en Phase 1 : chaque appel est rejeté avec « Non branché dans cette phase » ; les listes publiques (`services.catalog`, `shop.categories`) se résolvent à vide ; `auth.warmup`, `promos.seen/clicked` se résolvent sans erreur | Règles de Phase 1 ; D-07 |
| `context/Usercontext.jsx` | Remplacé en entier | Aucune session : utilisateur « aucun », toute connexion/rafraîchissement/OAuth échoue | Règles de Phase 1 ; D-07 |
| `context/ThemeContext.jsx` | Remplacé (réexport) | Réutilise le fournisseur de thème Next (cookie `hc_theme`, anti-flash) | M1 |
| `context/LanguageContext.jsx` | Modifié | La langue initiale vient du serveur (prop `initialLang` : cookie `hc_lang` > `Accept-Language` > `fr`, `src/lib/lang.js`) ; plus de lecture de `navigator.language` ni de bascule après montage. La traduction automatique (EN) est armée dans un `useLayoutEffect` (avant la première peinture). La suite (changement de langue par l'utilisateur, cookie `hc_lang` déjà existant dans Vite) est inchangée, sauf que sous un préfixe `/fr` ou `/en` la bascule navigue vers l'autre préfixe (M3-P2-M1, aucun cookie requis) | D-06 ; étape 3 |
| `i18n/autoTranslate.js` | Modifié | La traduction des nœuds ajoutés se fait en micro-tâche (`queueMicrotask`) au lieu de l'image suivante (`requestAnimationFrame`) : un texte français inséré pendant l'hydratation n'est plus peint avant sa traduction (EN). Dictionnaire et règles inchangés | D-06 ; étape 3 |
| `context/RegionContext.jsx` | Modifié | Appel `/api/geo` supprimé ; détection par fuseau horaire seulement | Aucun appel réseau en Phase 1 |
| `components/art/ServicePhoto.jsx` | Modifié | Affiche l'illustration de marque tant qu'aucune photo n'est enregistrée dans `data/photos.js` (supprime les requêtes 404) | D-05 |
| `components/sections/Learning.jsx` | Modifié | `aria-label` ajouté au lien de couverture de cours (défaut `link-name`) | D-03 ; A11Y-08 |
| `components/sections/ExploreServices.jsx` | Modifié | Le lien « Devenir partenaire » (`<a href="/infos#rejoindre">`) passe par `Link` : sous un préfixe `/fr` ou `/en`, un lien HTML simple vers une route migrée forçait une redirection du proxy et pouvait changer de langue (cookie absent) | M3-P2-M1 ; adaptateur centralisé |
| `components/ui/StoreBadges.jsx` | Modifié | Les badges (`<a href={to}>`, par exemple vers `/partenaires/u-study` depuis `/infos`) passent par `Link` : sous un préfixe `/fr` ou `/en`, un lien HTML simple vers une route migrée forçait une redirection du proxy et pouvait changer de langue. Même correction que `ExploreServices.jsx` ; `to="#"` reste inchangé | M3-P2-M2-A (T2) ; adaptateur centralisé |
| `components/app/AppShell.jsx` | Modifié | En-tête de l'espace /app aux couleurs de l'app Rafiki : sur ordinateur, logo R + « Rafiki » + « from Hcompany » (barre latérale) ; sur mobile, le logo R seul (barre du haut et tiroir) via `@/components/brand/RafikiBrand.jsx` ; le lien du logo de la barre latérale va à `/app` (au lieu de `/`, qui redirige déjà vers `/app` en production Vite). sur mobile, la barre de navigation du bas est masquée sur l'accueil `/app` seulement (gardée sur les autres pages). Rien d'autre ne change dans la coque | Demande du propriétaire du 12/12/2026 (accueil Rafiki) |

## Fichiers ajoutés (écrits à la main, absents de Vite)
| Fichier (relatif à `src/port/`) | Rôle |
|---|---|
| `router.jsx` | Adaptateur de `react-router-dom` : `Link`, `NavLink`, `useNavigate`, `useLocation`, `useParams`, `useSearchParams`, `Navigate`, `Outlet`, `matchPath` au-dessus du routeur Next. M3-P2-M1 : sous un préfixe `/fr` ou `/en`, les liens vers une route migrée du registre (`src/lib/migrated-routes.js`) sont préfixés ; l'état actif et `useLocation` raisonnent sans préfixe. M3-P2-M2-B2 : l'état de navigation (`state` de `Link`, `Navigate`, `navigate()`) est conservé dans `history.state.usr` comme dans React Router, et `useLocation().state` le restitue (logique dans `src/lib/nav-state.js`) ; sans `state`, navigation inchangée |
| `PortProviders.jsx` | Fournisseurs (reçoit `lang` du serveur) et éléments globaux de `App.jsx` (langue, région, toasts, utilisateur factice, panier, titres, remontée en haut, assistant et bandeau cookies (nouvelles présentations dans `src/components/assistant/Assistant.jsx` et `src/components/consent/CookieConsent.jsx`, même comportement), promo, bannière) |
| `ClientOnly.jsx` | Rendu client uniquement après montage (D-01, option A) |
| `PortBanner.jsx` | Bannière « Aperçu hors ligne · données fictives » |
| `data/photos.js` | Registre des photos de service réellement présentes (vide) |

## Fichiers de Vite non copiés
`main.jsx` (point d'entrée Vite), `dev3d.jsx` (outil de développement), `App.jsx` (remplacé par les layouts Next et `PortProviders.jsx`).
