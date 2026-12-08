# M2-B1 et M2-B2 : rapport (routes à jeton ou code, état de navigation)

Date : 8 décembre 2026. Branche `m2-b-routes-jeton`, créée depuis `main` (`ca4bfd8`). PR en brouillon, **aucun merge, aucun déploiement**.
Autorisation du propriétaire du 7 décembre 2026 (23:37 UTC) : décisions D-B1 à D-B6 confirmées ; M2-B1 (tests et preuves) et M2-B2 (adaptateur, `state` via `history.state`) autorisés.
**Hors périmètre, non touchés** : Auth Next (API, sessions, OTP), intégration fonctionnelle de `/nouveau-mot-de-passe`, Vite, backend, production, matcher, registre des routes migrées.

**STATUT : M2-B1 ET M2-B2 TERMINÉS. Tous les contrôles passent. Aucun écart de non-régression entre les builds « avant » et « après ».**

**Mise à jour du 8 décembre 2026 (correction A-1 / A-2)** : après la revue indépendante finale (anomalie A-1), correction autorisée par le propriétaire le 8 décembre et appliquée sur la même branche. Voir le §7. Les §3.1, §3.2 et §5 ont été corrigés en conséquence.

Audit préalable (non commité) : `HCOMPANY_M2B_AUDIT_PREPARATION.md`, dans les fichiers du projet.

---

## 1. Fichiers modifiés (liste exacte)

| Fichier | Nature | Lot |
|---|---|---|
| `src/lib/nav-state.js` | **ajouté**. Logique de l'état de navigation (lecture et écriture dans `history.state.usr`) ; `resolveNavState` ajouté par la correction A-1 (§7) | B2 |
| `src/port/router.jsx` | modifié. `Link`, `useNavigate`, `Navigate` transmettent `state`, et `useLocation().state` le restitue (+21 / −9 lignes) | B2 |
| `docs/m3/PORT_DIVERGENCES.md` | modifié. Ligne `router.jsx` complétée (le garde-fou `port-divergences` l'exige) | B2 |
| `tests/m2b-routes.test.js` | ajouté. 22 tests de contrat (routes, matcher, proxy, adaptateur, structure, jetons) | B1 |
| `tests/m2b-nav-state.test.jsx` | ajouté. 22 tests (fonctions, composants, parcours des pages portées) | B2 |
| `scripts/verify-m2b.mjs` | ajouté. Preuves HTTP brutes, preuves navigateur octet pour octet, parcours | B1 / B2 |
| `docs/m3/M3_P2_M2B_RAPPORT.md`, `docs/m3/data/m2b/` | ajoutés. Ce rapport et les relevés « avant » / « après » | — |

`git diff main..HEAD` hors `next-app/` : **0 fichier**. Vite (`src/`), `api/`, `vercel.json` et les configurations ne sont pas modifiés. Ne sont pas non plus modifiés : `src/proxy.js`, `src/lib/migrated-routes.js`, `next.config.mjs`, les pages des six routes, les pages portées et `/nouveau-mot-de-passe`.

---

## 2. M2-B1 : tests et preuves

### 2.1 Comportement actuel des routes (identique avant et après)

| Route | Réponse HTTP (requête brute) | Sous `/fr`, `/en`, `/FR` | Comportement visible (API et sessions non branchées) |
|---|---|---|---|
| `/demande-partenariat` | 200, aucun `Location`, aucun cookie, `no-store` | 404 | Avec jeton : « Ce lien n'est plus valide. » (appel d'invitation refusé par le bouchon). Sans jeton : « Il manque le lien de demande. » |
| `/connexion-qr` | idem | 404 | « Impossible de contacter le serveur. » et bouton « Actualiser » |
| `/scanner` | idem | 404 | « Connectez-vous d'abord… » et lien « Se connecter » |
| `/qr/:code` | idem | 404 | Même écran que `/scanner` |
| `/verifier` | idem | 404 | Accès direct sans état : renvoi vers `/connexion`, puis `/fr|/en/connexion`, comme dans Vite |
| `/mot-de-passe-oublie` | idem | 404 | Envoi refusé par le bouchon, la page reste affichée |
| `/nouveau-mot-de-passe` | idem | 404 | Aperçu de conception de la Phase 1, inchangé (B4 non autorisé) |

Relevé détaillé : `data/m2b/apres/verify-m2b.json` (clé `behaviour`).

### 2.2 Routes, paramètres et jetons : résultats

| Contrôle | Avant | Après |
|---|---|---|
| Tests de contrat `m2b-routes.test.js` (hors registre et hors matcher, le proxy laisse passer sans `Location` ni réécriture pour 12 formes × 3 langues, l'adaptateur ne préfixe jamais, pages sous `(legacy)` seulement, jeton lu uniquement par `useSearchParams().get("token")`, aucune écriture d'URL, `redirectTo` jamais lu dans l'URL, secret QR hors URL) | 22/22 (fichier exécuté sur le code de `main`) | 22/22 |
| HTTP brut : 7 routes × 13 formes de requête (dont les 12 de la preuve E-a de M1). 200, aucun `Location`, aucun `Set-Cookie`, `no-store`, 6 en-têtes de sécurité, `camera=(self)` | 91/91 | 91/91 |
| HTTP brut : 7 routes × `/fr`, `/en`, `/FR` donnent un 404 natif sans redirection | 21/21 | 21/21 |
| Navigateur : l'URL reçue par la page (relevée avant tout code applicatif) est **identique octet pour octet** à l'URL envoyée, ancre `#frag-1` comprise. 7 × 13 cas | 91/91 | 91/91 |
| Navigateur : jeton ni affiché, ni réémis dans une autre requête, aucun appel à un tiers. 7 × 13 cas | 91/91 | 91/91 |

**Conclusion B1** : votre règle permanente est respectée pour ces routes. Servies sans préfixe, elles ne subissent ni redirection ni réécriture, et la requête arrive dans la page octet pour octet. C'est l'inverse de la preuve E-a de M1 (redirection du proxy, 18 cas identiques sur 72), qui justifie D-B1.

---

## 3. M2-B2 : adaptateur de navigation

### 3.1 Fonctionnement
- **Convention de Vite (React Router)** : l'état de chaque entrée d'historique est rangé dans `history.state.usr`. Il survit au rechargement, au retour et à l'avance, et ne passe jamais par l'URL.
- **Sans `state`** (cas le plus fréquent) : chemin strictement identique à avant (`router.push` / `replace`, ou navigation par `next/link`). Le `href` rendu des liens n'est jamais modifié.
- **Avec `state`, même mise en page racine** (navigation douce de Next) : `router.push` inchangé. Next rend la page d'arrivée **avant** d'écrire la nouvelle URL dans le navigateur (`useInsertionEffect` de son `HistoryUpdater`). L'arrivée est donc reconnue grâce au chemin que Next est en train de rendre (`usePathname` et `useSearchParams`), et non grâce à `window.location`. L'état est servi dès le premier rendu de la page d'arrivée, puis écrit dans l'entrée créée, avec les clés internes de Next conservées. Pendant ce même premier rendu, l'état de l'entrée de départ n'est jamais servi. *Version initiale (`4cdbcfb`) : l'affirmation « lisible dès le premier rendu » était inexacte (anomalie A-1, corrigée au §7).*
- **Avec `state`, entre `/fr|/en` et les routes sans préfixe** : constat technique, Next fait déjà dans ce cas un **chargement complet** du document (`location.assign`), ce qui perd tout état. L'adaptateur crée l'entrée avec son état (`pushState` ou `replaceState` marqué `__NA`, que Next laisse passer), puis recharge la page. Le résultat visible est le même (une entrée, un chargement complet de la même URL), avec l'état en plus.
  - Une redirection serveur (307 du proxy) ferait perdre l'état. Pour une navigation **avec état** depuis une page sans préfixe, une route migrée est donc visée directement sous `/{langue}`. La langue est celle que choisirait le proxy : cookie `hc_lang`, sinon langue servie au chargement, elle-même calculée côté serveur à partir de `Accept-Language`. Vérifié avec cookie `en` et avec un navigateur en anglais (F4).
  - Retour et avance entre ces entrées : un écouteur `popstate`, installé avant celui de Next, recharge l'entrée atteinte. Sinon, Next aurait poussé une nouvelle entrée, ce qui perd l'état et l'historique « suivant ». Vérifié (F1 : retour, puis avance, puis retour, état conservé).
- Aucune écriture dans l'URL, un cookie, `localStorage` ou `sessionStorage` (vérifié en F1).

### 3.2 Parcours en navigateur (`scripts/verify-m2b.mjs`, partie `flows`)

| # | Parcours | Avant | Après |
|---|---|---|---|
| F1 | `/fr/connexion`, e-mail, `/verifier` : l'écran affiche l'e-mail (objectif `login`, destination transmis) | **échec** : renvoi vers `/fr/connexion` | OK |
| F1 | Rechargement de `/verifier` : état conservé | échec | OK |
| F1 | Retour vers `/fr/connexion` avec historique « suivant » conservé, puis avance vers `/verifier` avec son état | échec | OK |
| F1 | Aucune donnée d'état dans l'URL ni dans le stockage | OK | OK |
| F2 | `/scanner`, « Se connecter », `/fr/connexion` avec `redirectTo=/scanner`, sans 307 ; puis `/verifier` le reçoit | échec (deux 307, état perdu) | OK |
| F3 | Même parcours depuis `/qr/ABCDEFGH12` (`redirectTo=/qr/ABCDEFGH12`) | échec | OK |
| F4 | Cookie `hc_lang=en` : `/scanner` vers `/en/connexion`, état transmis, aucun 307. Navigateur en anglais sans cookie : idem, **absence de 307 désormais vérifiée aussi dans ce second cas** (A-7) | échec | OK |
| F5 | Lien **sans** état (« Changer d'e-mail ») : `/fr/connexion` sans état | OK | OK |
| F6 | Accès direct à `/verifier` sans état : renvoi vers `/connexion` (inchangé, comme Vite) | OK | OK |
| F7 | `/mot-de-passe-oublie` : envoi refusé par le bouchon, aucune navigation, **aucun état écrit** (vérifié depuis A-7). F7 n'exerce pas l'état : la transmission de l'état de `ForgotPassword` vers `/verifier` est couverte par **F8a** | OK | OK |
| F8a | `ForgotPassword` vers `/verifier` (navigation **douce**, appel exact fait par la page après un envoi réussi, rejoué en appelant le `navigate()` de la page) : e-mail affiché dès le premier rendu, sans renvoi vers `/connexion` ; rechargement, retour (avec « suivant » conservé) et avance ; clés de Next conservées | **échec** (renvoi vers `/fr/connexion`, 3 sur 3, comme la revue) | OK |
| F8b | `/fr/compte` (non connecté) vers `<Navigate replace state>` puis `/fr/connexion` (navigation douce) : `redirectTo=/compte` sur l'entrée, sans 307 ; rechargement ; transmis à `/verifier` ; retour | OK | OK |
| F8c | `/fr/creer-un-compte` vers `/fr/connexion` avec `{ mode: "partner" }` (navigation douce) : `SignIn` lit `mode` dans `useState`, donc **au premier rendu seulement**, et l'espace partenaire s'affiche ; puis navigation sans état : aucun état | **échec** (mode « code » affiché, état présent sur l'entrée mais lu trop tard) | OK |

Totaux du script : **avant** (`main`) 294 contrôles HTTP et navigateur OK, et parcours 4 OK / 10 échecs (l'état de navigation est perdu) ; **version initiale `4cdbcfb`** 308 OK (F1 à F7), et F8 5 OK / 6 échecs ; **après correction** **319 OK, 0 échec** (F1 à F8).

### 3.3 Tests unitaires (`m2b-nav-state.test.jsx`, 25 tests depuis la correction A-1)
Fonctions pures (`rootOf`, `stateTarget`, `proxyLang`). Navigation sans état strictement inchangée. Navigation douce (état lisible puis écrit, abandonné en cas d'arrivée ailleurs). Navigation entre racines (une seule entrée ajoutée, rechargement, langue du proxy, `replace`, état non sérialisable avec repli sur une navigation sans état). Absence de toute donnée d'état dans l'URL. `Link` (href inchangé ; clic sans état, clic modifié ou nouvel onglet non interceptés), `useNavigate`, `Navigate`, `useLocation`. Pages portées : `VerifyOtp` (avec et sans état), `SignIn` (transmet et relaie `redirectTo`), `QrScan` (`/scanner` et `/qr/:code`), `PartnerApply` (retour vers l'URL avec le jeton, selon la formule de Vite ; l'entrée d'origine et son jeton ne sont pas modifiés).

### 3.4 Pages concernées par le rétablissement de l'état (37 émetteurs dans le port)
L'état était jusqu'ici perdu partout dans Next. Le rétablir aligne ces pages sur Vite : retour après connexion (`AuthGate` et `Shared` de logement, restaurant, boutique, tourisme et transport ; `LoginGateModal`, `AppShell`, `CoursePlayer`, `Checkout`, `MySubscription`, `LodgeBook`, `ShopCheckout`, `InvoicePay`, `MoneyAgent`, `MoneyRequestPay`, `SellerStart`, `Account`, `PartnerApply`, `QrScan`), parcours OTP (`SignIn`, `Register`, `ForgotPassword`, puis `VerifyOtp`), onglet initial de `/app/money` (`AppHome` vers `MoneyHome`), `BackButton`. **Aucune** de ces pages ne change de destination : les 47 routes privées ont 0 écart (§4).

---

## 4. Non-régression : avant / après

« Avant » = build de `main` (`ca4bfd8`). « Après » = build de la branche. Mêmes scripts, même machine, `next start` sans `API_ORIGIN`.

| Contrôle | Avant | Après |
|---|---|---|
| `next build` | réussi | **réussi** ; liste des routes identique ; chunks statiques +2,7 Ko |
| vitest | 194/194 (13 fichiers) | **238/238** (15 fichiers : +22 B1, +22 B2) |
| `verify-m1` | 286 OK, 0 échec | 286 OK, 0 échec |
| `verify-routes` | 2 048 OK, **1 échec** | 2 048 OK, **1 échec** (identique) |
| `verify-m1-casse` | 25 OK, 0 échec | 25 OK, 0 échec |
| `verify-lang` | 78 OK | 78 OK |
| `verify-previews` | 56 OK | 56 OK |
| `verify-m1-browser` | 61 OK | 61 OK |
| `verify-m2a-nav` | 48 pages, 82 liens, 0 échec | 48 pages, 82 liens, 0 échec |
| `verify-hydration` | 0 erreur | 0 erreur |
| `verify-m2a` | 14 routes, 84 contrôles navigateur, 0 erreur | identique |
| `verify-private-routes` (47 routes) | 0 écart avec la Phase 1, 0 requête non-GET | identique ; **0 différence avant/après** (destination, aperçu, invitation de connexion, contenu) |
| `verify-m2b` | 294 OK + parcours 4/14 | **308/308** |

- L'échec de `verify-routes` (« marqueur de page `/infos` ») est **antérieur** à cette branche. Il est présent sur `main` depuis la refonte de `/infos` (PR #37), et identique avant et après. Non corrigé (hors périmètre).
- Le premier passage de `verify-m1-casse` sur « avant » a compté des fichiers du build « après », parce que les deux campagnes tournaient en parallèle. Relancé seul dans le dossier « avant » : 25/25 (`data/m2b/avant/verify-m1-casse-seul.txt`).
- `verify-proxy` n'a pas été relancé : il exige un build avec `API_ORIGIN`, et ni `next.config.mjs` ni les rewrites ne sont modifiés.
- Performance (C-08) : aucune campagne lancée, conformément à la décision du 6 décembre (pas de campagne pour solder les réserves). Les réserves restent inchangées : `/infos` à 20 et 100 connexions, `/money/facture/EX-1` à 100, `/compte` à 100 (sous surveillance, pas une régression confirmée). Le changement est côté client uniquement (navigation avec état), sans effet sur le rendu serveur.

---

## 5. Risques et limites restants

| # | Risque ou limite | Gravité | Suite |
|---|---|---|---|
| L-1 | Une navigation avec état entre `/fr|/en` et une route sans préfixe recharge le document. **Next le faisait déjà** ; l'adaptateur ne fait qu'y ajouter l'état. Conséquence pour l'Auth Next à venir : l'envoi du code lancé par `/connexion` (`startOtp`) juste avant le passage vers `/verifier` serait interrompu par le rechargement, et l'état en mémoire de `otpTracker` serait perdu. | **Élevée pour l'Auth Next**, nulle aujourd'hui (API non branchée) | À traiter dans la mission Auth Next : par exemple, envoi du code `keepalive`, ou `/verifier` et les pages OTP servies sous la même racine que `/connexion`. Cela demanderait de revoir D-B1, donc votre décision |
| L-2 | Dépendance aux clés internes de Next dans `history.state` (`__NA`, `__PRIVATE_NEXTJS_INTERNALS_TREE`) et au fait que Next laisse passer un `pushState` marqué `__NA`. Vérifié sur Next 16.4.6 | Moyenne | Relancer `verify-m2b` (parcours) à chaque montée de version de Next |
| L-3 | Si Next réécrit `history.state` sans l'état sur la même entrée (rafraîchissement du routeur, action serveur), l'état reste lu en mémoire pour l'entrée courante, mais n'est plus garanti après un rechargement | Faible (le port n'utilise ni l'un ni l'autre) | Documenté |
| L-4 | Langue visée directement pour une navigation avec état : cookie `hc_lang`, sinon langue servie au chargement. Si le cookie change dans un autre onglet entre-temps, la langue peut différer de celle que le proxy aurait choisie | Faible | Documenté |
| L-5 | Si la destination finale est elle-même redirigée par le serveur (par exemple `/`, puis `/app`), l'état est perdu, comme avant. Seul cas concerné dans le périmètre : `PartnerApply`, après envoi réussi (`navigate("/", { state: { justApplied } })`), inaccessible sans API | Faible | Documenté |
| L-6 | Les six routes restent non fonctionnelles : API et sessions non branchées, `/nouveau-mot-de-passe` toujours en aperçu de la Phase 1 | Bloquant pour l'usage réel | Missions Auth Next et B4, à autoriser |
| L-7 | `NavLink` et le setter de `useSearchParams` ne transmettent pas `state` (aucun appelant dans le port) | Très faible | Documenté |
| L-8 (A-3) | Navigation **avec état vers l'URL courante** : Next ne crée pas d'entrée, donc l'état n'est jamais appliqué, et l'état en attente reste en mémoire jusqu'à la navigation suivante. React Router remplacerait l'état de l'entrée courante. Aucun appelant identifié dans le port | Faible | Documenté, non corrigé (hors autorisation) |
| L-9 (A-4) | `nav-state.js` installe, au chargement du module (toutes les pages portées), un écouteur `popstate` global **en capture**, avec un drapeau `window.__hcNavStatePop`. Lors d'un retour ou d'une avance vers une entrée d'une autre mise en page racine créée par l'adaptateur, il appelle `stopImmediatePropagation()`, puis recharge la page à la place de Next. Comportement de l'historique après `pushState` puis rechargement vérifié **sous Chromium seulement** (Firefox et WebKit non vérifiés) | Faible | Relancer `verify-m2b` sous Firefox et WebKit avant toute mise en production |
| L-10 (A-5, A-6) | `state={null}` (menu « Nouveau » d'`AppShell`) suit le chemin « avec état », pour un résultat visible identique. `useNavigate()` ne renvoie plus la valeur de `router.push`, et `Navigate` exclut volontairement `state` de ses dépendances. Aucun appelant n'en dépend | Très faible | Documenté |

---

## 7. Correction A-1 / A-2 (8 décembre 2026)

Autorisation du propriétaire du 8 décembre 2026, après la revue indépendante finale (`HCOMPANY_PR40_REVUE_FINALE.md`). Code limité à `src/lib/nav-state.js` et `src/port/router.jsx`. Même branche, même PR #40, toujours en brouillon.

### 7.1 Défaut reproduit avant correction (build de `4cdbcfb`)
`verify-m2b`, partie F8 : **5 OK, 6 échecs** (`data/m2b/a1/avant-4cdbcfb/f8.txt`).
- **F8a**, `ForgotPassword` vers `/verifier` : la page arrive sur `/verifier` sans l'e-mail, puis renvoie vers `/connexion` et `/fr/connexion`. C'est la reproduction de la revue (A-1). L'état est pourtant présent sur l'entrée `/verifier`, ce que montre un retour arrière.
- **F8c** : `/fr/connexion` affiche le mode « code » au lieu de l'espace partenaire. L'état arrive après le premier rendu, alors que `SignIn` le lit dans `useState`.
- **F8b** (`/fr/compte` vers `/fr/connexion`) passait déjà : `SignIn` relit `redirectTo` à chaque rendu.

### 7.2 Correction technique
- **Cause** : Next rend la page d'arrivée **avant** d'écrire la nouvelle URL (`useInsertionEffect` de `HistoryUpdater`, `app-router.js`). L'adaptateur reconnaissait l'arrivée avec `window.location`, qui vaut encore l'URL de départ pendant ce premier rendu.
- **Correction** : l'arrivée est reconnue avec le chemin que Next est en train de rendre (`usePathname` et `useSearchParams`, déjà lus par `useLocation`). La nouvelle fonction `resolveNavState(renderPath, renderSearch, entryState)` dans `nav-state.js` fonctionne ainsi :
  - si une navigation douce avec état est en cours et que la page rendue est la destination, elle renvoie l'**état en attente**, dès le premier rendu (A-1) ;
  - si Next rend une URL différente de celle du navigateur (URL pas encore écrite), elle renvoie `null`, et **jamais** l'état de l'entrée de départ (A-2, corrigé par la même modification) ;
  - sinon, elle renvoie l'état de l'entrée active (`history.state.usr`, ou le repli en mémoire).
- Comparaison sur une forme normalisée (chemin décodé, et requête sérialisée par `URLSearchParams` comme le fait `useSearchParams`), pour que les requêtes non canoniques (`?flag`, `%7e`) ne faussent pas la détection.
- `readNavState` ne lit plus que l'entrée active. L'écriture dans `history.state` (`syncNavState`, après le commit de Next) et le chemin entre racines (`pushState` puis rechargement) sont **inchangés**. Les clés internes de Next restent préservées (F8a, contrôle dédié).
- `router.jsx` : `useLocation` passe le chemin rendu à `resolveNavState` (4 lignes).

### 7.3 Tests
- **Unitaires** (`m2b-nav-state.test.jsx`, 25 tests). La simulation suit désormais l'ordre réel de Next : rendu avec le nouveau chemin, URL et entrée inchangées, **puis** commit. Nouveaux tests : premier rendu en navigation douce (A-1), absence d'ancien état pendant le rendu d'une navigation sans état (A-2), requêtes non canoniques, et composant lisant l'état dans `useState` au premier rendu. **Ces 4 tests échouent sur le code de `4cdbcfb`** (vérifié), ce qui confirme qu'ils détectent le défaut.
- **Navigateur** : nouveau parcours **F8**, avec F8a `ForgotPassword` vers `/verifier`, F8b `/fr/compte` vers `/fr/connexion` et F8c premier rendu dans la racine `/fr`, chacun avec rechargement, retour et avance quand c'est pertinent. Les appels qui exigent l'API (`ForgotPassword` après un envoi réussi) sont rejoués à l'identique : le script appelle le `navigate()` de la page elle-même, retrouvé dans l'arbre React, sans aucun code applicatif modifié. Complété aussi : F4 (absence de 307 dans le second cas) et F7 (aucun état écrit) (A-7).

### 7.4 Résultats avant / après la correction

| Contrôle | `main` (`ca4bfd8`) | `4cdbcfb` (avant correction) | Après correction |
|---|---|---|---|
| vitest | 194/194 | 238/238 | **241/241** (15 fichiers) |
| `next build` | réussi | réussi | **réussi**, liste des routes identique à `main` |
| `verify-m2b` F1 à F7 | parcours 4/14 | 308/308 | 308/308 (avec F4 et F7 renforcés) |
| `verify-m2b` F8 | — | **5 OK / 6 échecs** | **11/11** |
| `verify-m2b` total | — | — | **319/319** |
| routes à jeton : HTTP brut (91 + 21) et URL octet pour octet en navigateur (91 + 91) | OK | OK | **OK, inchangé** |
| `verify-private-routes` (47 routes) | 0 écart | 0 écart | **0 écart, 0 différence champ par champ avec `main`** |
| `verify-m1` / `-m1-casse` / `-lang` / `-previews` / `-m1-browser` | 286 / 25 / 78 / 56 / 61 OK | identique | **identique** |
| `verify-m2a-nav` / `-hydration` / `-m2a` | 0 échec / 0 erreur / 0 erreur | identique | **identique** |
| `verify-routes` | 2 048 OK, 1 échec (marqueur `/infos`, antérieur) | identique | **identique** |

Relevés : `data/m2b/a1/`. Comportement sans état : inchangé (F5, F7, F8c deuxième partie, tests « sans état »). Matcher, registre, proxy, pages, Vite et backend : non modifiés.

### 7.5 Limites restantes
L-1 à L-10 (§5). L-1 (rechargement entre racines, qui interrompt l'envoi du code lancé par `/connexion`) reste **bloquant pour l'Auth Next**. La revue recommande l'option (b) : lancer l'envoi depuis `/verifier`. A-3 (état vers l'URL courante) est documenté sans correction (L-8).

## 6. Prochaine étape

Travaux arrêtés après M2-B1 et M2-B2. La suite relève de votre décision : revue de la PR en brouillon, mission Auth Next (D-B2, à la lumière de L-1), puis B4 (`/nouveau-mot-de-passe`). Toute extension demande une nouvelle autorisation.
