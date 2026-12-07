# HCOMPANY — Audit des dépendances Next.js (D-M2-06)

Date : 3 décembre 2026 · Périmètre : `next-app/` (le projet Vite racine n'est pas concerné par cet audit)
Résultat : **3 vulnérabilités traitées, 0 restante**, sans mise à jour majeure et sans toucher aux dépendances de production.

## 1. Constat initial (`npm audit`, commit `232ee39`)

3 vulnérabilités signalées : 1 haute, 2 modérées. **Aucune** n'apparaissait dans `npm audit --omit=dev` (0 vulnérabilité en production).

| # | Paquet (version installée) | Gravité npm | Plage affectée | Avis (extraits des données `npm audit`) | Origine |
|---|---|---|---|---|---|
| 1 | `vite` 6.4.3 | **Haute** | ≤ 6.4.3 | GHSA-9jrq-w75r-8gcw (script inter-origine via middleware personnalisé) ; GHSA-rq7h-c2jc-7f22 (fichiers hors `server.fs.allow` servis selon le chemin du projet) ; 3 avis `launch-editor` (GHSA-698v-4r3x-3vcv, GHSA-r825-w8mm-5pxw, GHSA-587h-7wmj-h5pm : échappement/contournement sous Windows) | dépendance directe (devDependency épinglée) |
| 2 | `vitest` 5.0.0 | Modérée | 5.0.0-beta.1 – 5.0.2 | via `@vitest/mocker` | dépendance directe (devDependency) |
| 3 | `@vitest/mocker` 5.0.0 | Modérée | 5.0.0-beta.1 – 5.0.2 | GHSA-qxg6-89mg-rqv8 (injection de code via enregistrement de mock non authentifié, CVSS 4,7) ; GHSA-xp26-3454-mjgp (contournement de la liste d'autorisation de redirection, séparateur `\` Windows, CVSS 5,9) | transitive de `vitest` |

Limite de cet audit : les pages détaillées des avis GitHub n'étaient pas accessibles depuis la session (accès réseau restreint). Les titres, plages et scores proviennent de la sortie `npm audit --json`. L'évaluation d'exposition ci-dessous repose donc sur ces titres et sur l'usage réel des outils dans le projet, pas sur la lecture intégrale des avis.

## 2. Périmètre réel : développement, test ou production ?

| Question | Constat (vérifié) |
|---|---|
| Les paquets sont-ils des `devDependencies` ? | Oui : `vite` et `vitest` sont dans `devDependencies` (`package.json` lignes 37–38). |
| Sont-ils présents dans l'arbre de production ? | `npm audit --omit=dev` : **0 vulnérabilité**. `vite` n'apparaît en production que comme **peer optionnel** de `@sentry/cloudflare` (adaptateur Cloudflare), dédoublonné avec notre devDependency ; il n'est ni chargé ni exécuté par Next.js sur Vercel. |
| Le code livré les utilise-t-il ? | Non. `vite` ne sert qu'à `vitest` (transformation des tests). Aucun `vite dev`/`vite build` n'est lancé dans `next-app/` (le build est fait par Next.js/Turbopack). |
| Un serveur Vite ou Vitest est-il exposé ? | Non. Les tests s'exécutent par `vitest run` (jsdom), sans interface web, sans mode navigateur, sans serveur de développement ouvert. |

## 3. Exposition réelle

- **Production : nulle.** Aucun de ces paquets n'est dans le bundle ni dans l'exécution serveur ; l'audit de production est vide avant et après.
- **Développement / test : faible.** Les avis Vite concernent le **serveur de développement** (middleware, `server.fs.allow`, ouverture d'éditeur) ; les avis `launch-editor` et la traversée `\` sont **spécifiques à Windows**. Nous n'exécutons pas ce serveur et les tests tournent sous Linux (bac à sable et Vercel). Les avis `@vitest/mocker` concernent des fonctions de mock/redirection exposées par les modes serveur/navigateur de Vitest, non utilisés ici.
- **Risque résiduel avant correction :** un développeur Windows lançant un serveur Vite/Vitest exposé pourrait être concerné. D'où la correction, malgré l'exposition faible.

## 4. Correction minimale appliquée

| Paquet | Avant | Après | Type de saut |
|---|---|---|---|
| `vite` (devDependency) | 6.4.3 | **6.4.6** | correctif (même 6.x) |
| `vitest` (devDependency) | 5.0.0 | **5.1.2** | mineur (même 5.x), recommandé par `npm audit` (`isSemVerMajor: false`) |
| `@vitest/mocker`, `@vitest/spy` (transitives) | 5.0.0 | 5.1.2 | suivent `vitest` |
| transitives de test : `obug`, `tinybench`, `tinyexec`, `why-is-node-running` | — | mises à jour mineures/majeures **internes à vitest** | induit ; `siginfo` et `stackback` retirés |

Aucune dépendance de production modifiée (`next`, `react`, `react-dom`, `@sentry/nextjs`, `framer-motion`, etc. : versions identiques). Comparaison des deux `package-lock.json` : seuls les paquets ci-dessus changent.
`npm audit fix --force` n'a **pas** été utilisé ; les versions ont été fixées explicitement.

Note : la mise à jour du lockfile s'est faite avec `npm install --package-lock-only` sans le plantage arborist rencontré en M1 (qui concernait l'ajout initial de vitest 5.0.0).

## 5. Vérification des régressions

| Contrôle | Résultat |
|---|---|
| `npm ci` (sans option) dans une copie propre puis dans le dépôt | OK, **0 vulnérabilité** |
| `npm audit` (complet) | **0 vulnérabilité** |
| `npm audit --omit=dev` | 0 vulnérabilité (inchangé) |
| Tests Next (`vitest run`) | **29/29** (identique à avant) |
| `next build` de production | OK, 100 routes, aucun avertissement |
| Frontend Vite racine | non modifié (aucun fichier hors `next-app/` touché) |

## 6. Statut final

| Vulnérabilité | Statut |
|---|---|
| `vite` (haute) | **Corrigée** (6.4.6) |
| `vitest` (modérée) | **Corrigée** (5.1.2) |
| `@vitest/mocker` (modérée) | **Corrigée** (5.1.2) |
| Vulnérabilités ouvertes | **0** |

## 7. Points de vigilance

- Si le propriétaire souhaite une vérification indépendante du contenu des avis, relire les 7 identifiants GHSA cités (§1) sur le site GitHub Advisories.
- L'ancienne contrainte « vite épinglé à 6.4.3 » existait pour contourner un plantage npm 10.9.9 à l'ajout initial de vitest 5.0.0 ; elle reste valable comme précaution (versions exactes, pas de plage).
- Le projet Vite racine (frontend actuel) n'a pas été audité ici : hors périmètre de la décision.
