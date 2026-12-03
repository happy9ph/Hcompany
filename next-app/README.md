# next-app — fondation Next.js (migration M1)

Projet **isolé** du frontend Vite de production (dossier parent, inchangé). Voir `HCOMPANY_NEXTJS_MIGRATION_BLUEPRINT.md` et le rapport M0/M1.

- Next.js 16.4.6 + React 19.3.1 (App Router, JavaScript), Tailwind v4 (PostCSS).
- Variables : `API_ORIGIN` (serveur) pour les rewrites `/api/v1` et `/uploads` ; `NEXT_PUBLIC_SENTRY_DSN` (public, optionnel). Voir `.env.example`.
- Installation : `npm ci` (si npm 10 plante sur vitest 5.0.0, c'est un bug npm connu à l'*ajout* de la dépendance, pas à `npm ci`).
- Tests : `npm test` · Build : `npm run build` · Proxy : lancer `API_ORIGIN=http://127.0.0.1:4100 next start -p 3100` puis `npm run verify:proxy`.
- Preview Vercel : projet distinct `hcompany-next-preview` (racine `next-app`), construit uniquement pour la branche `nextjs-m1-foundation`.
- Pages `/` et `/m1-check` : techniques, non indexées, à supprimer avant toute mise en production.

## M2 — routes et layouts (branche `nextjs-m2-routes-layouts`)

- `src/lib/routes-manifest.js` : inventaire des 101 entrées du routeur Vite (`src/App.jsx`) et leur équivalent App Router (généré, vérifié par `tests/routes.test.js`).
- Groupes de routes : `(site)` public, `(auth)` connexion, `(console)` partenaire/agent/admin, `app/` (coque `/app`). Chaque coque est statique : aucun provider M3, aucun appel réseau.
- 94 pages = **emplacements temporaires** (`PageRenderer` (M3 : interfaces à données fictives)) ; le contenu réel est migré après M3. 4 redirections dans `next.config.mjs` (307).
- Contrôle d'accès : `src/lib/access.js` (`canAccess`, `homeFor`) + `AccessGate`. En M2 il n'y a **pas de session** : toute route non publique n'affiche aucun contenu. Règles de rôle **provisoires**.
- **À SUPPRIMER avant la production** : `/` (page technique M1), `/m1-check`, `/m2-check`, `/m2-check/crash` et leurs composants de contrôle.
- Vérifications : `npm test`, puis `npm run build && env -u API_ORIGIN npx next start -p 3200` et `npm run verify:routes`.
- Tests (décision D-M2-01, `vite.config.js` intact) : Next → `npm test` **depuis `next-app/`** ; Vite → `npx vitest run --exclude "next-app/**"` **depuis la racine** (un `vitest run` nu à la racine collecte aussi `next-app/tests`).
- Documents de clôture M2 : `docs/m2/` (matrice des accès, audit des dépendances, matrice des métadonnées, rapport de clôture).
