# M3-P2 / M2 — Rapport de préparation (socle transversal, vague V1)

Date : 5 décembre 2026 · Base : branche `m3-p2-m1-foundations` (M1 acceptée avec réserve de performance, décision du propriétaire).
**Préparation uniquement : aucune ligne de code M2 écrite, aucun merge, aucun déploiement, backend et Vite intacts.** L'exécution attend votre autorisation écrite.

Sources : `M3_PHASE2_MIGRATION_PLAN.md` §4 (mission M2) et `M3_PHASE2_ROUTES_MATRIX.md` (hors dépôt, plan du 4 déc.), rapports M1, code actuel de la branche (`src/app/fr|en`, `src/proxy.js`, `src/lib/migrated-routes.js`, layouts des groupes), 130 tests unitaires verts (3 ignorés : `describe.skipIf(!hasVite)`, actifs dans le dépôt complet).

## 0. Point de départ (architecture M1 acceptée, à préserver)
Dossiers statiques `src/app/fr/` et `src/app/en/` (6 pages pilotes : `/infos`, `/h/:slug`, `/formations`, `/formations/:id`, `/connexion`, `/compte`) ; `<html lang>` constant par dossier ; proxy à matcher littéral étroit (7 motifs) ; registre unique `migrated-routes.js` ; adaptateur de navigation `localizePath` ; tout le reste sert encore l'arbre `(legacy)` sans préfixe. Vite reste le repli figé.
**Réserve de performance à porter dans chaque mesure M2** : `/fr|en/infos` à 20 connexions 88,0 % ; `/money/facture/EX-1` à 100 connexions 89,5 %. Seuils C-08 inchangés.

## 1. Périmètre M2 proposé
Le plan de la Phase 2 décrit M2 comme « 26 routes transversales ». La matrice n'en liste que **25** (écart de comptage à corriger dans la documentation). Après retrait des pilotes déjà migrés (3 : `/infos`, `/connexion`, `/compte`), des 2 routes neutres (`/qr/:code`, `/oauth-callback`) et de la racine `/`, il reste **19 routes à migrer**. Pour tenir la règle permanente sur les routes à jeton et garder la vitesse, je propose de **scinder M2** :

| Lot | Routes | Contenu |
|---|---|---|
| **M2-A (à exécuter en premier)** — 13 routes sans jeton | `/confidentialite`, `/conditions` (textes inchangés), `/creer-un-compte`, `/interpretation`, `/bienvenue`, `/partenaires/u-study`, `/partenaires/:slug` (liste fermée), `/services/:slug` (5 slugs fermés : cybersecurite, developpement, design, infrastructure, maintenance), `/app` (coque, page d'accueil seulement), `/dashboard`, `/settings`, `/admin`, `/agent` | Pages `fr/` et `en/`, registre, matcher, adaptateur, tests, mesures. |
| **M2-B (reporté, décision D-03)** — 6 routes à jeton ou code | `/demande-partenariat`, `/connexion-qr`, `/scanner`, `/verifier`, `/mot-de-passe-oublie`, `/nouveau-mot-de-passe` | Interdites au matcher tant qu'un test HTTP de bout en bout n'a pas prouvé la conservation octet pour octet des paramètres (règle permanente). Or Next normalise la requête **avant** le proxy (constaté en M1) : cette preuve est impossible par redirection. **Recommandation : les laisser servies sans préfixe** (variante D-03 « service sans préfixe », aucun passage par le proxy). |
| **Inchangés** | `/qr/:code`, `/oauth-callback`, `/`, `/fr`, `/en` | Aucun déplacement ; tests de non-redirection seulement. D-02 (rôle de `/`, `/fr`, `/en`) reste ouverte. |

Hors M2 : tout le reste de `/app/*` (V2 et suivantes), SEO, traductions, hébergement, nettoyage.

## 2. Tâches dans l'ordre d'exécution (M2-A)
1. **T0 — Référence « avant »** (sans code) : relever sur la branche actuelle les en-têtes, statuts et comportements sans session des 13 routes (scripts `verify-private-routes`, `verify-routes` existants) ; fixer le protocole de mesure et les builds de référence.
2. **T1 — Tranche verticale `/interpretation`** (voir §6) : prouve le chemin complet et mesure le coût d'un 8ᵉ motif de matcher.
3. **T2 — Pages publiques statiques** : `/confidentialite`, `/conditions`, `/creer-un-compte`, `/partenaires/u-study`, `/bienvenue`.
4. **T3 — Routes à liste fermée** : `/services/:slug`, `/partenaires/:slug` (`dynamicParams = false`, format strict, 404 sans rendu ni cache ; `/partenaires/h-learning` et `/u-study` restent des routes statiques distinctes).
5. **T4 — Layouts par langue des coques** : groupes `(site)`, `(console)`, `(app)` sous `fr/` et `en/` avec langue constante. Les versions actuelles déclarent `lang="fr"` en dur ou lisent le cookie (`getRequestLang()` dans le layout `/app`) : à remplacer par la constante du dossier, sans changer le contenu. Test d'égalité fr/en (comme en M1).
6. **T5 — Coques et pages privées/rôle** : `/app`, `/dashboard`, `/settings`, `/admin`, `/agent`. **Aucune protection ajoutée ni retirée** (D-08 non touchée) ; comparaison avant/après sans session.
7. **T6 — Navigation** : `localizePath` pour les 13 nouvelles routes ; les liens vers les routes non migrées (`/app/money`, jetons…) restent sans préfixe ; test de parcours des liens (aucun 404, aucun double préfixe).
8. **T7 — Campagne de vérification complète** (§4) puis rapport M2-A et décision du propriétaire (autoriser ou non M2-B / M3 H-Money).

## 3. Dépendances et blocages
- **Autorisation d'écriture sur `src/proxy.js`** : le matcher est un littéral statique ; l'exception E-b (M1) ne couvrait que la mission corrective. Il faut la lever explicitement pour M2-A (ajout de motifs seulement).
- **D-03** (routes à jeton) : à trancher pour M2-B ; M2-A n'en dépend pas.
- **D-02** (`/`, `/fr`, `/en`) : non bloquant si ces routes restent hors M2.
- **D-08** (classification d'accès) : non modifiée ; **D-11** (textes légaux, version anglaise absente) : `/confidentialite` et `/conditions` migrés tels quels (contenu français), à signaler comme réserve.
- Listes de slugs et formats : provisoires (`services.js`, `partners.js`), à refixer au raccordement du backend.
- **Performance** : la réserve M1 est connue ; la croissance du matcher (7 → ~20 motifs) est le principal risque nouveau (voir §5). Aucun blocage externe : pas de backend, pas d'hébergeur requis.

## 4. Tests et critères d'acceptation
Tests : vitest complet (130 actuels, **aucun supprimé ni ignoré**, nouveaux tests de contrat registre ↔ matcher ↔ fichiers, égalité fr/en, non-collision `/partenaires/*`, slugs invalides) ; `verify-hydration` (3 passages FR/EN, 0 erreur) ; `verify-lang` ; `verify-routes` et `verify-private-routes` avant/après identiques ; `verify-m1`, `verify-m1-casse` étendus ; en-têtes de cache (SSG `s-maxage`, redirections `private, no-store`, aucun `Set-Cookie`) ; test « 1 000 slugs invalides → 0 fichier créé sous `.next` » ; exclusions (API, uploads, OAuth, QR) jamais redirigées ; navigateur bureau et mobile ; Vite et backend : diff vide.
Critères : 13 routes en 200 FR/EN, URL nues redirigées en 307 avec requête conservée, 404 natifs inchangés (casse, langues inconnues), comportement sans session identique à la référence, 0 erreur d'hydratation, aucune écriture ni paiement.
**Performance** : protocole C-08 inchangé (débit ≥ 90 %, p95 ≤ 125 % de la référence ; ≥ 5 instances, ≥ 5 tours, médianes) sur les nouvelles routes vs leur version actuelle sans préfixe ; **les deux points de la réserve (`/infos` à 20, `/money/facture` à 100) sont remesurés et rapportés à chaque campagne, sans être présentés comme conformes**. Tout nouveau dépassement est présenté tel quel pour décision.

## 5. Complexité et risques
Complexité M2-A : **M** (≈ 26 pages + 6 layouts + registre, matcher, adaptateur, ≈ 10 fichiers de tests et scripts, soit ~45 fichiers) ; M2-B : S à M selon D-03.
| Risque | Gravité | Parade |
|---|---|---|
| Surcoût du matcher élargi aggravant la réserve (`/infos` à 20) | moyenne | une entrée à la fois (T1 mesure le coût), regroupement des motifs si besoin, mesure C-08 à chaque lot ; arrêt si dégradation nette |
| Coques `/app`, `/dashboard`, `/admin` : langue lue d'un cookie ou fixée `fr` | moyenne | langue constante par dossier (T4), tests d'égalité, aucun changement de contenu |
| Collision `/partenaires/h-learning`, `/u-study` avec `:slug` ; liens `/app/*` non migrés | moyenne | routes statiques prioritaires + test de non-collision ; liens non migrés laissés sans préfixe |
| Jeton perdu ou altéré par redirection | élevée | routes à jeton exclues de M2-A |
| Croissance du cache (slugs arbitraires) | moyenne | listes fermées, `dynamicParams = false`, test 0 fichier |
| Régression des protections d'accès | élevée | aucun changement ; comparaison avant/après sans session |
| Textes légaux modifiés par inadvertance | élevée | contenu réexporté sans édition ; test d'identité des pages |
| Duplication fr/en (2 fichiers par route) qui diverge | faible | test d'égalité des fichiers (déjà en place) |

## 6. Première tâche d'implémentation exacte
**M2-A / T1 — Tranche verticale `/interpretation`** (public, sans jeton, statique), après T0 (référence « avant », sans code) :
1. Créer `src/app/fr/(port)/interpretation/page.jsx` et `src/app/en/(port)/interpretation/page.jsx` (réexport de la page `(legacy)`, comme les pilotes).
2. Ajouter `/interpretation` au registre `migrated-routes.js` (`MIGRATED_ROUTES` et `PROXY_MATCHER`) et au littéral de `config.matcher` de `src/proxy.js` (autorisation E-b requise).
3. Étendre les tests de contrat (registre ↔ matcher ↔ fichiers, égalité fr/en, 404 de casse, redirection 307 avec requête) ; relancer l'ensemble des tests.
4. Vérifier en HTTP réel et navigateur (FR/EN, hydratation), puis mesurer le coût du 8ᵉ motif sur `/infos` (20 et 100 connexions) avec le protocole C-08 : résultat rapporté, réserve comprise.
Arrêt immédiat de la tâche : test existant en échec, redirection d'une route non migrée, dégradation nette des points de réserve.

## 7. Décisions demandées avant exécution
1. Autoriser l'exécution de **M2-A** (T0 à T7) sur la branche `m3-p2-m1-foundations` ou sur une nouvelle branche M2 (à préciser) ; PR #35 non mergée.
2. Lever l'exception E-b pour `src/proxy.js` (ajout de motifs uniquement) et pour `src/lib/migrated-routes.js`.
3. D-03 : confirmer que les 6 routes à jeton restent sans préfixe (M2-B reporté).
4. Confirmer que `/`, `/fr`, `/en` restent hors M2 (D-02 ouverte).

M2 n'est pas démarré. Aucun merge, aucun déploiement.
