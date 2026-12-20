# Hcompany Next.js — Lot 2 : les 4 pages remplacées par des maquettes

Date : 20 décembre 2026. Dépôt `happy9ph/hcompany`, branche **`claude/project-thread-2ewvo7`**, commit `213c343` (au-dessus du lot 1). Aucune PR, aucune fusion, aucun déploiement.

## 1. Les 4 maquettes retenues (à confirmer par hap)

Méthode : parmi les 94 pages du manifeste des routes, celles dont la page Next n'importe pas la page reprise de Vite. Il en restait exactement 4, toutes affichées par `PageRenderer` avec la mention « Aperçu de conception — données fictives » :

| Route | Page Vite raccordée | Avant |
|---|---|---|
| `/dashboard` (+ `/fr`, `/en`) | `PartnerDashboard.jsx` (espace partenaire) | aperçu dans la coque « console » |
| `/settings` (+ `/fr`, `/en`) | `Settings.jsx` | aperçu dans la coque « site » |
| `/nouveau-mot-de-passe` | `auth/NewPassword.jsx` | aperçu (décision D-B4 de ne pas la porter, levée par ta décision du 20/12) |
| `/oauth-callback` | `auth/OAuthCallback.jsx` (retour Google) | aperçu |

Les 4 pages Vite étaient déjà copiées dans `src/port/` sans modification : je ne les ai pas touchées.

## 2. Fichiers modifiés

| Fichier | Changement |
|---|---|
| `src/app/(legacy)/(console)/dashboard/page.jsx`, `(site)/settings/page.jsx`, `(auth)/nouveau-mot-de-passe/page.jsx`, `(auth)/oauth-callback/page.jsx` | Importent la page Vite (`@/port/pages/...`) au lieu de `PageRenderer` |
| `src/app/(legacy)/(console)/layout.jsx`, `(site)/layout.jsx`, `(auth)/layout.jsx` | Montent `PortProviders` (session, langue, toasts) comme le groupe `(port)`. Les gabarits de la Phase 1 ne servaient qu'à ces 4 aperçus |
| `src/app/fr|en/(console)/layout.jsx`, `fr|en/(site)/layout.jsx` | Idem, langue fixée par le dossier |
| `tests/guardrails`, `previews`, `m2b-routes`, `m1-foundations` | Assertions mises à jour : plus aucun aperçu |
| `scripts/verify-lot1-render.mjs` | Parcours navigateur lots 1 et 2 contre Render |
| `docs/lots/data/verify-lot1-lot2-render-2026-12-20.json` | Résultats (adresse de test masquée) |

`PageRenderer` et les gabarits restent dans le code (plus utilisés par aucune route) : je ne supprime rien sans ton accord.

## 3. Tests

| Suite | Résultat |
|---|---|
| Vitest `next-app` | **293/293** |
| Parcours Render complet (lots 1 + 2) | **39/39** |
| `verify-routes.mjs` : les **99 routes** du manifeste (94 pages, 4 redirections, coque /app), 404, en-têtes, noindex | **2 039 vérifications, 0 échec** |
| Code hors `next-app/` (Vite) | Aucune différence avec `main` |

Pages raccordées, contre Render :
- **Sans session** : `/dashboard` et `/settings` affichent la vraie page (invitation à se connecter), `/nouveau-mot-de-passe` renvoie vers `/mot-de-passe-oublie` comme dans Vite, `/oauth-callback` sans jeton affiche « Connexion Google incomplète ». Aucune erreur JavaScript.
- **`/oauth-callback` avec de vrais jetons** (obtenus par connexion, au même format que le retour Google) : `/auth/oauth/complete` 200, jetons retirés de l'URL, cookie de session posé, arrivée sur `/fr/app`.
- **Connecté** : `/settings` et `/fr/settings` réels ; `/nouveau-mot-de-passe` affiche le formulaire (non soumis : le mot de passe n'est pas changé) ; `/dashboard` charge les données partenaire avec le jeton (`partners/me` 404 normal pour un compte client, modules, services).
- **H-Money en simulation** : `/app/money`, `/app/factures`, `/money` chargent leurs données depuis Render (change, transferts, factures, corridors : 200). Devis `money/quote` testé (200, calcul seul). Garde `simulated: true` vérifiée avant tout. **Aucune requête d'écriture H-Money** n'a été envoyée (le script échoue s'il en voit une) : ni transfert, ni facture, ni paiement.

## 4. Risques

1. **Apparence de `/dashboard` et `/settings`** : elles prennent l'apparence Vite (celle du site en ligne) et non plus la coque « console » bleu ardoise de la Phase 1. C'est le comportement de référence ; à valider visuellement.
2. **Garde côté client** : ces pages ne portent plus le marqueur de garde serveur de la Phase 1 ; elles se protègent comme les autres pages reprises (le backend refuse toute donnée sans droit).
3. **H-Money** : seule la lecture a été testée sur le backend central. Un parcours d'écriture simulé (création de demande ou de facture) devrait se faire sur la recette Render isolée en préparation, pas sur le central.

## 5. Décision attendue

- Valider les lots 1 et 2. Si oui, j'ouvre une PR vers `main` pour présentation (fusion seulement avec ton OK). Une fusion limitée à `next-app/` ne redéploie pas le Vite (Ignored Build Step).
- Plus tard, avec ton accord séparé : `HC_API_LIVE=1` sur le projet Vercel `hcompany-next-preview` (aperçu branché sur le central ou sur la recette), et le choix de l'adresse de retour Google.
- Supprimer ou garder le compte de test `qa.next.lot1.20261220@example.com`.
