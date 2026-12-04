# Spike M3 — routes retenues et justification (rédigé AVANT les tests)

Branche expérimentale `spike/m3-lang-prefix` (worktree isolé). `nextjs-m3-ux-ui` et la PR #34 ne sont pas modifiées.

| # | Route (sans préfixe → préfixée) | Cas technique couvert | Pourquoi |
|---|---|---|---|
| 1 | `/infos` → `/fr/infos`, `/en/infos` | Route publique, groupe `(home)`, rendu serveur partiel | Page d'accueil réelle, la plus visitée et la plus sensible au SEO |
| 2 | `/h/demo` | Présentation de service (H-Learning/HService) | Page « vitrine » d'un service, paramètre `[slug]` |
| 3 | `/formations` | Route issue du frontend Vite porté (`(port)`, rendu client) | Représente les ~80 routes portées ; c'est le cas où la coquille statique compte le plus |
| 4 | `/formations/1` | Route dynamique `[id]` + `generateStaticParams` | Teste la composition `[lang]` × paramètre, et le comportement pour un id non prégénéré |
| 5 | navigation interne | Liens `/infos` → `/formations` → `/formations/1`, bouton de langue | Vérifie le préfixage centralisé dans l'adaptateur `router.jsx` et la bascule de langue sans cookie |
| 6 | `/compte` et `/connexion` | Pages privées/auth : invitation à se connecter (D-07) | Testées en chargement seul : aucune protection modifiée, aucune connexion réelle, aucun appel métier |

Hors spike (volontairement non touchés) : OAuth (`/oauth-callback`), QR (`/qr/:code`), liens partagés, redirections M2, API, toutes les autres routes. Le `proxy` du spike n'a **qu'un matcher de 6 motifs** : aucune autre URL n'y passe.
Limite connue du prototype : les liens vers des routes hors spike ne sont pas préfixés (la migration complète les traiterait).
