# M3 Phase 1 — Étape 3 : langue décidée côté serveur

Branche `nextjs-m3-ux-ui`, PR #34 (Draft). Périmètre : étape 3 uniquement. Étapes 4 à 10 non commencées.

## 1. Règle appliquée
1. Cookie `hc_lang` lu côté serveur en priorité (valeurs `fr` ou `en` seulement ; toute autre valeur est ignorée).
2. Sinon : en-tête `Accept-Language`, première langue prise en charge (`fr`, `en`), selon les valeurs `q` ; `*`, `q=0` et étiquettes invalides ignorés.
3. Sinon : `fr`.
4. Aucun nouveau cookie : vérifié (aucun `Set-Cookie` sur 1927 requêtes).

## 2. Commits
| Commit | Contenu |
|---|---|
| `8054c52` | `src/lib/lang.js` (règle), `src/lib/lang-server.js`, layouts racine/home/port/app/site/auth/console, `error.jsx`, `not-found.jsx`, `tests/lang.test.js`, `verify-routes.mjs` (7 cas de langue) |
| `7c83bbc` | `LanguageContext.jsx` (langue initiale reçue du serveur, plus de lecture de `navigator.language`), `autoTranslate.js` (traduction en micro-tâche), `PORT_DIVERGENCES.md` |
| `53e80eb` | `scripts/verify-lang.mjs`, `scripts/measure-ttfb.mjs` |

## 3. Comportement
- Le HTML initial contient la bonne langue ; `<html lang>` est correct dès la réponse (aussi sur 404 et page d'erreur).
- Premier rendu serveur et premier rendu client identiques : pas d'erreur d'hydratation.
- Lien d'évitement (« Aller au contenu principal » / « Skip to main content ») traduit côté serveur.
- Gabarits uniquement en français (aperçus `/dashboard`, `/settings`, etc.) : `<html lang>` suit la langue décidée, mais le bloc de contenu est balisé `lang="fr"` (exact pour les lecteurs d'écran).

## 4. Tests et résultats
| Contrôle | Résultat |
|---|---|
| vitest (tout le projet) | 91 tests OK (dont `lang.test.js`, divergences port/Vite) |
| `verify-routes` : 7 cas de langue × toutes les routes + 404 | 1927 OK, 0 échec, aucun `Set-Cookie` |
| `verify-hydration` : 95 routes × 2 langues × 3 chargements | 570 chargements, 0 erreur de console ou d'hydratation |
| `verify-previews` (4 aperçus) | 56 OK |
| `verify-lang` : 6 scénarios (EN sans cookie, FR sans cookie, FR+cookie en, EN+cookie fr, DE non pris en charge, cookie invalide) × 7 routes | 78 OK, 0 échec : `<html lang>` jamais différent de la langue attendue, aucun texte de l'autre langue à aucun moment |

## 5. Mesures (build de production local, N=40 par route et variante, avant = commit `3a5bffc`)
| Aspect | Avant | Après |
|---|---|---|
| TTFB médian (serveur local) | 2–5 ms | 3–6 ms (écart de l'ordre de 1 ms, non significatif en local) |
| `Cache-Control` | `s-maxage=31536000`, `x-nextjs-cache: HIT` (statique) | `private, no-cache, no-store, max-age=0, must-revalidate` |
| Langue du HTML initial | toujours `fr` | `fr` ou `en` selon règle |
| Taille HTML | 10,5–44 Ko | identique (±0,1 Ko) |

## 6. Conséquences à connaître (SSR, cache, CDN)
- **Toutes les routes sont maintenant dynamiques** : lire `cookies()` et `headers()` dans le layout racine empêche le rendu statique. Plus de cache CDN partagé des pages ; chaque requête est rendue par le serveur. En local la différence de latence est négligeable, mais en production le TTFB dépendra du temps de calcul serveur, du lieu de l'hébergement et de la charge. **Non mesuré en production** (aucun déploiement autorisé).
- Piste si le coût devient gênant (hors autorisation, décision à prendre) : variantes de page par langue (`/fr`, `/en`) ou cache CDN avec clé sur `hc_lang`/`Accept-Language`.
- Conséquence sur D-01/D-02 : le rendu progressif home puis langue reste possible, mais la mise en cache statique de la page d'accueil n'est plus possible tant que la langue est décidée par ce mécanisme.

## 7. Écarts, limites, points restants
1. **Flash français corrigé en deux temps.** Sur `/formations`, `/app`, `/confidentialite` en anglais, du texte français apparaissait une image avant sa traduction automatique. Corrigé : traduction armée dans un `useLayoutEffect` (avant la première peinture) et exécutée en micro-tâche. Ce changement touche `autoTranslate.js`, fichier identique à Vite jusque-là : enregistré dans `PORT_DIVERGENCES.md`. Vite n'est pas modifié.
2. **Limite de la mesure.** `verify-lang` compare avec les mots de l'autre langue sur l'union de tous les états de la page, pour éviter de prendre pour une fuite un contenu animé (cas de `/infos` en français). Ce choix la rend moins sensible si la version de référence flashait elle-même ; avant la correction, la version « finale » seule avait bien détecté les 9 cas du point 1.
3. **Traduction automatique incomplète par nature** : un texte absent du dictionnaire `enDict.js` reste en français en anglais (comportement identique à Vite). La couverture du dictionnaire n'a pas été auditée route par route.
4. **Consentement « essentiel seulement »** supprime le cookie `hc_lang` (comportement Vite conservé) : la langue retombe alors sur `Accept-Language`. Un utilisateur dont le navigateur est en français mais qui avait choisi l'anglais repasse en français.
5. **Pages temporaires** (`/m1-check`, `/m2-check`, …) : `<html lang>` correct, contenu français non balisé (supprimées avant production, D-10).
6. Le sélecteur de langue du pied de page continue d'écrire le cookie `hc_lang` existant (comportement Vite, pas un nouveau cookie).
7. Un serveur resté en marche pendant une reconstruction a servi des fichiers périmés (500 sur un chunk) : problème d'environnement de test, pas du code livré ; contrôles refaits sur un serveur propre.

## 8. Respect des restrictions
Vite non modifié ; protections d'accès inchangées ; aucune route ni composant supprimé ; aucun accès backend ni donnée de production ; aucun paiement ; aucun merge ni déploiement ; PR #34 reste Draft ; commits distincts. Étapes 4 à 10 : en attente de votre validation.
