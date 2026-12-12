# HCOMPANY — Note de mise à jour des rapports M-2 / M-3 (12 décembre 2026)

- Dépôt : `happy9ph/Hcompany` · `main` au moment de la note : `530eb0b8a461511ad19bc2a9d860a80e90171b88`
- Date : 12 décembre 2026
- Rapports concernés (présents dans `main` depuis la PR #41, commit `c20f4a6`, fusion `a4ed914` du 11 décembre 2026) :
  - `HCOMPANY_PR36_FINAL_AUDIT.md` (audit du 6 décembre 2026) ;
  - `HCOMPANY_M2_M3_VITE_ISOLATION.md` (correctifs M-2 / M-3 du 6 décembre 2026).
- Objet : réconcilier l'état historique décrit par ces deux rapports avec l'état réel du projet. **Les deux rapports ne sont pas modifiés** : ce sont des instantanés datés. Cette note les complète sans les remplacer.

Convention : « **Constaté** » = vérifié le 12 décembre 2026 par l'API GitHub, l'historique git ou l'API Vercel (§4). « **Rapporté** » = repris d'un rapport ou d'une décision du propriétaire sans nouvelle vérification. Heures en UTC, heure de Lusaka (UTC+2) entre parenthèses.

---

## 1. État documenté au 6 décembre 2026

C'est l'état que décrivent les deux rapports. Il était exact à leur date.

| Sujet | État au 6 décembre (d'après les rapports) |
|---|---|
| PR #36 (`m2-a-transversal` → `main`) | Ouverte, **Draft**, auditée à `888031b`, puis tête `bd37a4f` après les correctifs. Base `main` = `fe5247c`. |
| Verdict de l'audit | **READY WITH CONDITIONS** : fusion possible seulement après traitement ou acceptation explicite de M-1 à M-4. |
| M-1 | **Ouvert.** Le projet Vercel `hcompany` (Vite) fait un déploiement de production à chaque fusion dans `main` et n'ignore pas les commits limités à `next-app/`. |
| M-2 | **Corrigé** dans `bd37a4f` : `@source not "../next-app";` dans `src/index.css`. CSS et JS de production Vite identiques à `main`. |
| M-3 | **Corrigé** dans `bd37a4f` : `exclude: [...configDefaults.exclude, "next-app/**"]` dans `vite.config.js`. Tests Vite 145/145 sur l'arbre fusionné. |
| M-4 | **À confirmer.** Branche de production et Ignored Build Step de `hcompany-next-preview` non lisibles par l'API. |
| Statut des rapports | **Non commités** (« il faut l'approbation du propriétaire pour les ajouter »). |
| Fusion, déploiement | Aucun. |

## 2. Décisions prises le 7 décembre 2026

| Heure | Décision ou événement | Source |
|---|---|---|
| ≈ 08:00 (10:00) | Le propriétaire **accepte M-1** (redéploiement de production du Vite lors de la fusion) **et M-4**. Il autorise une vérification finale en lecture seule, sans fusion ni déploiement. La fusion ne vaut pas mise en production du Next.js. | Rapporté (décision du propriétaire) |
| 08:00–08:15 (10:00–10:15) | Vérification finale : verdict **PRÊTE À FUSIONNER** (rapport `HCOMPANY_PR36_MERGE_READINESS.md`, conservé hors dépôt). | Rapporté |
| 08:06:12 (10:06:12) | **PR #36 fusionnée** par le propriétaire : commit de fusion `c26f16a`, tête `bd37a4f`. | Constaté (GitHub) |
| 08:06 (10:06) | Conséquence attendue de M-1 : déploiement de production Vite `dpl_4V7oZknKt19zNKjDgfn9ANk7JXDE` (`c26f16a`), `READY`. | Constaté (Vercel) |
| 08:53:23 (10:53:23) | PR #37 (refonte `/infos`, `next-app/` uniquement) fusionnée : `ca4bfd8`. Elle déclenche elle aussi un déploiement de production Vite, `dpl_8Fnjqd6GWyZABzcR77vAVPurgLdS`, sans aucun changement du code Vite. | Constaté (GitHub, Vercel) |

Remarque : le rapport de vérification finale décrit un état antérieur à la fusion, même si sa fenêtre de vérification (08:00–08:15) chevauche l'heure de fusion (08:06:12). Il ne doit donc pas être interprété comme un constat post-fusion.

## 3. État documentaire au 12 décembre 2026

### 3.1 Événements entre le 8 et le 11 décembre

| Date | Événement | Source |
|---|---|---|
| 8 déc. | Les deux rapports sont commités sur `m2-a-transversal` (commit `c20f4a6`, documentation seule), puis proposés à `main` dans la PR #41. | Constaté (git, GitHub) |
| 8 déc., 17:17 (19:17) | Avec l'autorisation du propriétaire, l'Ignored Build Step du projet `hcompany` est remplacé par : `[ "${VERCEL_GIT_COMMIT_REF#nextjs-}" != "$VERCEL_GIT_COMMIT_REF" ] \|\| git diff --quiet HEAD^ HEAD -- . ':(exclude)next-app'`. Un commit qui ne touche que `next-app/` n'est plus construit. | Rapporté (réglage) ; commande constatée dans les journaux de build du 11 déc. |
| 11 déc., 18:55:25 (20:55:25) | PR #40 (M2-B) fusionnée : `51b35ba`. | Constaté (GitHub) |
| 11 déc., 18:55:43 (20:55:43) | PR #41 fusionnée : `a4ed914`. **Les deux rapports entrent dans `main`, contenu inchangé.** | Constaté (GitHub, git) |
| 11 déc., 21:51:06 (23:51:06) | PR #49 (hygiène : CI Next sur `main`, nouvelle CI Vite, liens `/app`) fusionnée : `530eb0b`. | Constaté (GitHub) |

### 3.2 Réconciliation des affirmations des rapports

| Affirmation des rapports (6 déc.) | État réel au 12 déc. | Source |
|---|---|---|
| PR #36 en Draft, non fusionnée | **Fusionnée** le 7 déc. (`c26f16a`). | Constaté |
| Rapports « non commités » | **Commités** (`c20f4a6`) et **présents dans `main`** depuis le 11 déc. (`a4ed914`). | Constaté |
| M-1 ouvert : chaque fusion dans `main` redéploie le Vite en production | **Accepté** le 7 déc., puis **atténué** le 8 déc. Depuis, parmi les déploiements observés sur `main`, les fusions limitées à `next-app/` sont annulées par l'Ignored Build Step : #43 à #48, #40 et #41 sont toutes `CANCELED`. Une fusion qui touche un fichier hors de `next-app/` peut encore déclencher un déploiement de production Vite ; la PR #49 en fournit un exemple (fichiers `.github/`, déploiement `dpl_DAagpapbvFRWnsvAF3ZHwnNPhpjP`, `READY`). | Constaté (Vercel) |
| M-2 corrigé | Toujours en place dans `main` (arrivé avec la fusion de #36). | Constaté (git) |
| M-3 corrigé | Toujours en place dans `main`. | Constaté (git) |
| M-4 à confirmer | **Accepté** le 7 déc. Constat du 12 déc. : les déploiements observés sur `main` chez `hcompany-next-preview` sont en `target: production`, tous `CANCELED` par l'Ignored Build Step. La branche de production est donc vraisemblablement `main` (déduction, le réglage n'est pas lisible par l'API). Parmi les déploiements observés, le seul déploiement de production Next `READY` reste `dpl_ER7UZ9qTy3bJ54RDGiEwxQmCX4fg` (`nextjs-m1-foundation`, `6a555a4`). | Constaté (Vercel) ; branche déduite |
| Aucune CI Vite sur `main` | Depuis la PR #49 : `vite-ci.yml` (push et PR vers `main`, hors `next-app/**`) et `nextjs-ci.yml` (push sur `main` et PR, `next-app/**`). | Constaté (dépôt) |

### 3.3 Production au 12 décembre

- **La production reste le frontend Vite.** Déploiement de production actuel du projet `hcompany` : `dpl_DAagpapbvFRWnsvAF3ZHwnNPhpjP` (`530eb0b`, `READY`). Hors de `next-app/` et de `.github/`, le code est identique à celui de `ca4bfd8` (7 déc.). Constaté.
- **Le Next.js n'est pas en production.** Aucune bascule n'a été décidée. Constaté.

### 3.4 Documents de référence

| Document | Emplacement |
|---|---|
| `HCOMPANY_PR36_FINAL_AUDIT.md` (6 déc.) | `next-app/docs/m3/`, instantané historique, non modifié |
| `HCOMPANY_M2_M3_VITE_ISOLATION.md` (6 déc.) | `next-app/docs/m3/`, instantané historique, non modifié |
| `HCOMPANY_VERCEL_M1_M4_FINAL_VERIFICATION.md` (7 déc.), `HCOMPANY_PR36_MERGE_READINESS.md` (7 déc.), `HCOMPANY_VERCEL_M1_FIX_PROPOSAL.md` (8 déc.) | Hors dépôt (dossier de travail du projet), non versionnés |
| Cette note (12 déc.) | `next-app/docs/m3/` |

## 4. Vérifications du 12 décembre 2026

| Vérification | Commande ou appel | Résultat |
|---|---|---|
| État des PR #36, #37, #40, #41, #49 | `GET /repos/happy9ph/hcompany/pulls/{n}` | Toutes fusionnées, aux heures et commits cités |
| Contenu de la fusion #41 | `git diff --stat 51b35ba a4ed914` | 2 fichiers ajoutés, les deux rapports |
| Contenu de la fusion #49 | `git diff --stat a4ed914 530eb0b` | 5 fichiers : `.github/` (2) et `next-app/` (3) |
| Code hors `next-app/` entre `ca4bfd8` et `a4ed914` | `git diff --stat ca4bfd8 a4ed914 -- . ':(exclude)next-app'` | Aucune différence |
| Déploiements observés de `hcompany` sur `main` | Vercel `list_deployments` (10 plus récents sur `main`, plus recherche par SHA pour `c26f16a`) | `READY` pour `c26f16a`, `ca4bfd8`, `530eb0b` ; `CANCELED` pour #43 à #48, `51b35ba`, `a4ed914` |
| Commande Ignored Build Step | Vercel `list_deployment_events` (builds de `a4ed914` et `530eb0b`) | Commande du §3.1 ; `a4ed914` annulé (« exit code 0 »), `530eb0b` construit |
| Déploiements observés de `hcompany-next-preview` | Vercel `list_deployments` (4 plus récents, plus filtre production `READY`) | Déploiements observés sur `main` en `target: production`, tous `CANCELED` ; seul `READY` de production observé : `6a555a4` |

Cette note est de la documentation seule, sous `next-app/`. Aucun code, aucune configuration Vercel, aucune CI et aucun déploiement n'ont été modifiés pour la produire.
