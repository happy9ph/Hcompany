# Registre des divergences entre `src/port/` (Next.js) et la source Vite (`../src`)

Créé le 4 décembre 2026 (M3 Phase 1, étape 1). **Vite n'est jamais modifié.** `src/port/` contient plus de 300 fichiers copiés de Vite ; ce registre liste tout ce qui diffère **sur le fond**.
Contrôle automatique : `tests/port-divergences.test.js` échoue si un fichier modifié ou ajouté n'est pas listé ici, ou si une ligne ci-dessous ne correspond plus à rien.
Toute nouvelle divergence (par exemple une correction d'accessibilité, D-03) doit être ajoutée ici **avec sa raison** dans le même commit.

## Différences mécaniques tolérées (non listées fichier par fichier)
Environ 250 fichiers ne diffèrent que par : la directive `"use client";` en tête ; l'import du routeur (`react-router-dom` → `@/port/router.jsx`) ; le chargement dynamique côté client des modules réservés au navigateur (Leaflet `MapView`, visionneuses 3D `Viewer3D`/`WalkView`, `TablePlan2D`) via `next/dynamic` avec `ssr: false`. Aucun changement de comportement visible.

## Fichiers de Vite modifiés sur le fond
| Fichier (relatif à `src/port/`) | Nature | Raison | Référence |
|---|---|---|---|
| `lib/api.js` | Remplacé en entier | Sélecteur (Auth Next / H-Money, 12 déc. 2026) : client réel `lib/api.live.js` si le build fixe `HC_API_LIVE=1` (voir `next.config.mjs` : API_ORIGIN valide et local), sinon adaptateur `lib/api.stub.js`, par défaut. Adaptateur, inchangé : aucun appel réseau : chaque appel est rejeté avec « Non branché dans cette phase » ; les listes publiques (`services.catalog`, `shop.categories`) se résolvent à vide ; `auth.warmup`, `promos.seen/clicked` se résolvent sans erreur | Règles de Phase 1 ; D-07 |
| `context/Usercontext.jsx` | Remplacé en entier | Sans API (par défaut) : aucune session, comme en Phase 1. Avec API (`HC_API_LIVE=1`) : même API publique que Vite (`useUser`), mais l'état vit dans `context/session.js` (un seul état par chargement de page, partagé par les 9 layouts) au lieu d'un état React par fournisseur ; échec du rafraîchissement après un 401 = session effacée | Règles de Phase 1 ; D-07 ; Auth Next |
| `pages/auth/SignIn.jsx` | Modifié (lot 1, L-1) | Le code OTP n'est plus demandé avant de quitter la page : la navigation vers `/verifier` porte `sendOtp: true` dans son état. Raison : `/connexion` est sous `/fr|/en` et `/verifier` non, la navigation recharge donc le document et coupait la requête en cours | Lot 1 (autorisation du 20 déc. 2026) |
| `pages/auth/Register.jsx` | Modifié (lot 1, L-1) | Même changement que `SignIn.jsx` pour l'inscription (`purpose: "register"`) | Lot 1 |
| `pages/auth/VerifyOtp.jsx` | Modifié (lot 1, L-1) | À l'arrivée avec `sendOtp: true`, la page demande le code une fois, puis retire le drapeau de l'entrée d'historique (`replaceCurrentNavState`, `src/lib/nav-state.js`) : F5 et retour arrière ne renvoient pas de code. Sans le drapeau, comportement Vite inchangé | Lot 1 |
| `context/ThemeContext.jsx` | Remplacé (réexport) | Réutilise le fournisseur de thème Next (cookie `hc_theme`, anti-flash) | M1 |
| `context/LanguageContext.jsx` | Modifié | La langue initiale vient du serveur (prop `initialLang` : cookie `hc_lang` > `Accept-Language` > `fr`, `src/lib/lang.js`) ; plus de lecture de `navigator.language` ni de bascule après montage. La traduction automatique (EN) est armée dans un `useLayoutEffect` (avant la première peinture). La suite (changement de langue par l'utilisateur, cookie `hc_lang` déjà existant dans Vite) est inchangée, sauf que sous un préfixe `/fr` ou `/en` la bascule navigue vers l'autre préfixe (M3-P2-M1, aucun cookie requis) | D-06 ; étape 3 |
| `i18n/autoTranslate.js` | Modifié | La traduction des nœuds ajoutés se fait en micro-tâche (`queueMicrotask`) au lieu de l'image suivante (`requestAnimationFrame`) : un texte français inséré pendant l'hydratation n'est plus peint avant sa traduction (EN). Dictionnaire et règles inchangés | D-06 ; étape 3 |
| `context/RegionContext.jsx` | Modifié | Appel `/api/geo` supprimé ; détection par fuseau horaire seulement | Aucun appel réseau en Phase 1 |
| `components/art/ServicePhoto.jsx` | Modifié | Affiche l'illustration de marque tant qu'aucune photo n'est enregistrée dans `data/photos.js` (supprime les requêtes 404) | D-05 |
| `components/sections/Learning.jsx` | Modifié | `aria-label` ajouté au lien de couverture de cours (défaut `link-name`) | D-03 ; A11Y-08 |
| `components/sections/ExploreServices.jsx` | Modifié | Le lien « Devenir partenaire » (`<a href="/infos#rejoindre">`) passe par `Link` : sous un préfixe `/fr` ou `/en`, un lien HTML simple vers une route migrée forçait une redirection du proxy et pouvait changer de langue (cookie absent) | M3-P2-M1 ; adaptateur centralisé |
| `components/ui/StoreBadges.jsx` | Modifié | Les badges (`<a href={to}>`, par exemple vers `/partenaires/u-study` depuis `/infos`) passent par `Link` : sous un préfixe `/fr` ou `/en`, un lien HTML simple vers une route migrée forçait une redirection du proxy et pouvait changer de langue. Même correction que `ExploreServices.jsx` ; `to="#"` reste inchangé | M3-P2-M2-A (T2) ; adaptateur centralisé |
| `lib/home.js` | Modifié (bascule) | `homeFor` renvoie `/` (au lieu de `/app`) pour un client ; admin, agent et partenaire inchangés | Bascule Next (21 déc. 2026, décision du propriétaire) : « / » est l'accueil du site (contenu de `/infos`) et l'accueil client `/app` est retiré (remplacé par l'application Rafiki) |
| `components/app/AppShell.jsx` | Modifié (bascule) | Onglet « Accueil », logo et retour arrière de secours visent `/` au lieu de `/app` ; la garde de rôle compare `homeFor(user)` à `/` | Bascule Next (21 déc. 2026, décision du propriétaire) : « / » est l'accueil du site (contenu de `/infos`) et l'accueil client `/app` est retiré (remplacé par l'application Rafiki) |
| `components/app/FloatingPromo.jsx` | Modifié (bascule) | `/app` retiré de la liste des pages qui affichent la promo flottante | Bascule Next (21 déc. 2026, décision du propriétaire) : « / » est l'accueil du site (contenu de `/infos`) et l'accueil client `/app` est retiré (remplacé par l'application Rafiki) |
| `components/money/r/PayPanel.jsx` | Modifié (bascule) | Lien du logo H-Money : `/` au lieu de `/app` | Bascule Next (21 déc. 2026, décision du propriétaire) : « / » est l'accueil du site (contenu de `/infos`) et l'accueil client `/app` est retiré (remplacé par l'application Rafiki) |
| `components/ui/BackButton.jsx` | Modifié (bascule) | Retour de secours à la racine d'un service : `/` au lieu de `/app` | Bascule Next (21 déc. 2026, décision du propriétaire) : « / » est l'accueil du site (contenu de `/infos`) et l'accueil client `/app` est retiré (remplacé par l'application Rafiki) |
| `components/ui/LoginGateModal.jsx` | Modifié (bascule) | Destination par défaut après connexion : `/` au lieu de `/app` | Bascule Next (21 déc. 2026, décision du propriétaire) : « / » est l'accueil du site (contenu de `/infos`) et l'accueil client `/app` est retiré (remplacé par l'application Rafiki) |
| `pages/money/MoneyAgent.jsx` | Modifié (bascule) | Lien « Accueil » : `/` au lieu de `/app` | Bascule Next (21 déc. 2026, décision du propriétaire) : « / » est l'accueil du site (contenu de `/infos`) et l'accueil client `/app` est retiré (remplacé par l'application Rafiki) |
| `pages/money/MoneyHome.jsx` | Modifié (bascule) | Lien « Accueil » : `/` au lieu de `/app` | Bascule Next (21 déc. 2026, décision du propriétaire) : « / » est l'accueil du site (contenu de `/infos`) et l'accueil client `/app` est retiré (remplacé par l'application Rafiki) |

## Fichiers ajoutés (écrits à la main, absents de Vite)
| Fichier (relatif à `src/port/`) | Rôle |
|---|---|
| `router.jsx` | Adaptateur de `react-router-dom` : `Link`, `NavLink`, `useNavigate`, `useLocation`, `useParams`, `useSearchParams`, `Navigate`, `Outlet`, `matchPath` au-dessus du routeur Next. M3-P2-M1 : sous un préfixe `/fr` ou `/en`, les liens vers une route migrée du registre (`src/lib/migrated-routes.js`) sont préfixés ; l'état actif et `useLocation` raisonnent sans préfixe. M3-P2-M2-B2 : l'état de navigation (`state` de `Link`, `Navigate`, `navigate()`) est conservé dans `history.state.usr` comme dans React Router, et `useLocation().state` le restitue (logique dans `src/lib/nav-state.js`) ; sans `state`, navigation inchangée |
| `PortProviders.jsx` | Fournisseurs (reçoit `lang` du serveur) et éléments globaux de `App.jsx` (langue, région, toasts, utilisateur factice, panier, titres, remontée en haut, assistant et bandeau cookies (nouvelles présentations dans `src/components/assistant/Assistant.jsx` et `src/components/consent/CookieConsent.jsx`, même comportement), promo, bannière) |
| `ClientOnly.jsx` | Rendu client uniquement après montage (D-01, option A) |
| `PortBanner.jsx` | Bannière « Aperçu hors ligne · données fictives » |
| `data/photos.js` | Registre des photos de service réellement présentes (vide) |
| `lib/api.live.js` | Auth Next / H-Money : copie de `src/lib/api.js` (Vite), contrat identique ; seule différence `BASE_URL = ""` (même origine, rewrites `/api/v1/*` vers `API_ORIGIN`), sans `import.meta.env` |
| `lib/api.stub.js` | Adaptateur sans réseau de la Phase 1 (ancien `lib/api.js`, contenu inchangé) |
| `context/session.js` | Auth Next : état de session au niveau du module (restauration unique par `/auth/refresh`, `withAuth` avec rejeu après 401, connexion/déconnexion) |

## Fichiers de Vite non copiés
`main.jsx` (point d'entrée Vite), `dev3d.jsx` (outil de développement), `App.jsx` (remplacé par les layouts Next et `PortProviders.jsx`).
