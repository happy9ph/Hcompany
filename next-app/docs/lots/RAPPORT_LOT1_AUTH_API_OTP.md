# Hcompany Next.js — Lot 1 : client API, authentification, session, correctif OTP

Date : 20 décembre 2026. Dépôt `happy9ph/hcompany`, branche **`claude/project-thread-2ewvo7`** (poussée, aucune PR, aucune fusion dans `main`, aucun déploiement). Commits : `0bd33eb` (fusion de `auth-next-hmoney` dans `main` d36fd04, sans conflit) puis `fb25c2d` (lot 1).

## 1. Ce que contenait `auth-next-hmoney` (examiné avant fusion)

Un seul commit, `f0aeeb1` (12 déc.), 11 fichiers, tous sous `next-app/` :

| Fichier | Rôle | Retenu ? |
|---|---|---|
| `src/port/lib/api.live.js` | Copie du client Vite `src/lib/api.js`, contrat identique ; seule différence `BASE_URL = ""` (même origine). Vérifié par `diff` : aucune autre différence | Oui |
| `src/port/lib/api.js` / `api.stub.js` | Sélecteur : client réel si `HC_API_LIVE=1` au build, sinon l'adaptateur sans réseau de la Phase 1 (inchangé) | Oui |
| `src/port/context/session.js` + `Usercontext.jsx` | Une seule session par chargement de page (partagée par les 9 layouts), restauration par `/auth/refresh`, `withAuth` qui rejoue une fois après un 401, jeton d'accès en mémoire seulement | Oui |
| `next.config.mjs` | Activation **réservée à un backend local** (`localhost`), origine distante interdite | **Remplacé** (décision du 20/12 : aucun backend local) |
| `scripts/verify-auth-next.mjs` | Parcours navigateur contre un backend local simulé | Conservé comme historique, marqué « remplacé » |
| tests `auth-next-api`, `auth-next-session`, `guardrails` | Contrat API, session, garde-fous | Oui, adaptés |

`main` avait avancé de 2 commits depuis (tuile « Places » H-Learning) : aucun recouvrement, fusion propre.

## 2. Changements du lot 1 (`fb25c2d`)

| Fichier | Changement |
|---|---|
| `next-app/next.config.mjs` | Le client réel s'active seulement si `HC_API_LIVE=1` **et** `API_ORIGIN` = backend central en HTTPS (`hcompany-backend-cp9u.onrender.com`, ou un hôte ajouté par `HC_API_ALLOWED_HOSTS` pour la future recette Render, même code). `localhost` refusé sauf `HC_API_ALLOW_LOOPBACK=1` (tests avec faux backend) ; réseau privé (`192.168.x`) toujours refusé ; HTTP, port explicite et autres hôtes refusés |
| `src/port/pages/auth/SignIn.jsx`, `Register.jsx`, `VerifyOtp.jsx`, `src/lib/nav-state.js` | **Correctif OTP** (§3) |
| `docs/m3/PORT_DIVERGENCES.md` | 3 divergences déclarées (le test du registre l'exige) |
| tests | Activation (8 cas), correctif OTP (2 cas) |

Aucun build Vercel existant ne bascule : le projet `hcompany-next-preview` n'a pas `HC_API_LIVE`, il reste sur l'adaptateur sans réseau.

## 3. Ce que j'ai retenu comme « correctif OTP » (à confirmer par hap)

L'audit Next.js cité n'est pas dans le projet ; j'ai donc cherché le défaut moi-même. **Constat :** `/fr/connexion` et `/fr/creer-un-compte` (routes migrées, mise en page racine `/fr`) envoient vers `/verifier` (route historique, autre mise en page racine). Next recharge alors tout le document. Or Vite lance la demande de code **juste avant** de changer de page : le rechargement coupe la requête, et l'écran `/verifier` perd l'état de l'envoi.

**Preuve** (build d'avant le correctif, même backend Render, adresse sans compte donc aucun e-mail) : 3 essais sur 3, la requête part mais **aucune réponse n'arrive**, et `/verifier` n'affiche ni « Code envoyé » ni erreur, ni bouton « Réessayer ». Après correctif : réponse 202 et « Code envoyé. Pensez à regarder vos courriers indésirables. »

**Correctif :** l'écran de départ n'envoie plus le code ; il passe `sendOtp: true` dans l'état de navigation. `/verifier` envoie le code une seule fois à l'arrivée, puis retire le drapeau de l'entrée d'historique : une actualisation ou un retour arrière ne renvoie pas de code, comme dans Vite. `/mot-de-passe-oublie` n'était pas touché (il attend déjà la réponse avant de changer de page).

## 4. Tests

| Suite | Résultat |
|---|---|
| Vitest `next-app` | **293/293** (290 avant le lot) |
| Parcours navigateur contre Render relayé par Next (`scripts/verify-lot1-render.mjs`, parties du lot 1) | **23/23** |
| `verify-routes.mjs` (build par défaut, sans API) | 2 039 vérifications, 0 échec |

Détail du parcours Render :
- **Connexion** par mot de passe via l'interface : `/auth/login` 200, retour sur la page privée demandée.
- **Session** : restaurée après rechargement complet et F5 (un seul `/auth/refresh` 200). Cookie `refresh_token` httpOnly, Secure, `Path=/api/v1/auth`, posé sur l'hôte du site Next (first-party, pas de `Domain`). Aucun jeton lisible par JavaScript.
- **Renouvellement** : l'expiration (15 min sur Render) est simulée par un 401 injecté côté navigateur → vrai `/auth/refresh` Render 200 → rejeu 200, sans déconnexion.
- **OTP** : demande envoyée une seule fois depuis `/verifier` (202), confirmation affichée, drapeau retiré, pas de renvoi à l'actualisation, code erroné → 400 et message. **Uniquement avec une adresse sans compte** : le backend ne crée aucun code et n'envoie rien.
- **Google** : `/auth/google/login` 200, redirection vers Google (interceptée), `redirect_uri` = callback du backend central (pas `localhost`).
- **Déconnexion** : `/auth/logout` 200, cookie effacé, page privée → connexion (refresh 401).
- Garde : `money/corridors` répond `simulated: true` ; aucune écriture H-Money.

## 5. Ce qui n'a PAS été testé, et pourquoi

- **Réception réelle d'un code OTP** : il faut une boîte que hap contrôle. Test manuel proposé : connexion par code avec ton adresse en alias `+test`.
- **Retour réel de Google** : Render renvoie vers une seule adresse (`FRONTEND_SUCCESS_REDIRECT`), a priori le site Vite. La page Next `/oauth-callback` est raccordée au lot 2 et testée avec de vrais jetons, mais un vrai retour Google vers Next demande de changer cette variable Render (non fait, autorisation requise).

## 6. Écritures faites sur le backend central (données fictives)

- 1 compte de test créé par `/auth/register` (aucun e-mail à l'inscription) : `qa.next.lot1.20261220@example.com` (id 23, rôle client). À supprimer quand tu veux ; le mot de passe n'est conservé nulle part dans le dépôt.
- Connexions, renouvellements, déconnexions de ce compte ; 3 demandes OTP pour des adresses **sans compte** (aucun code créé).

## 7. Risques

1. **Tests sur le backend central** : conformes à ta décision (données fictives), mais tout aperçu Next activé écrira dans cette base.
2. **Google n'a qu'une adresse de retour** : Next, Vite et Hpartenaire ne peuvent pas tous la recevoir. À trancher avant la bascule.
3. **Garde côté client** pour les pages privées raccordées (comme les autres pages reprises de Vite) ; le backend reste l'autorité.

## 8. Décision attendue

- Confirmer que le « correctif OTP » visé est bien celui du §3 (sinon, préciser lequel).
- Valider le lot 1 (avec le lot 2) pour une présentation en PR vers `main` (aucune fusion sans ton OK).
