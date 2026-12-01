# next-app — fondation Next.js (migration M1)

Projet **isolé** du frontend Vite de production (dossier parent, inchangé). Voir `HCOMPANY_NEXTJS_MIGRATION_BLUEPRINT.md` et le rapport M0/M1.

- Next.js 16.4.6 + React 19.3.1 (App Router, JavaScript), Tailwind v4 (PostCSS).
- Variables : `API_ORIGIN` (serveur) pour les rewrites `/api/v1` et `/uploads` ; `NEXT_PUBLIC_SENTRY_DSN` (public, optionnel). Voir `.env.example`.
- Installation : `npm ci` (si npm 10 plante sur vitest 5.0.0, c'est un bug npm connu à l'*ajout* de la dépendance, pas à `npm ci`).
- Tests : `npm test` · Build : `npm run build` · Proxy : lancer `API_ORIGIN=http://127.0.0.1:4100 next start -p 3100` puis `npm run verify:proxy`.
- Preview Vercel : projet distinct `hcompany-next-preview` (racine `next-app`), construit uniquement pour la branche `nextjs-m1-foundation`.
- Pages `/` et `/m1-check` : techniques, non indexées, à supprimer avant toute mise en production.
