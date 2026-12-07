# M2-A : point de contrôle A (T2 + T3)

Date : 6 décembre 2026. Branche `m2-a-transversal`, sans PR. PR #35 non touchée. Aucun merge, aucun déploiement. Vite et backend : diff vide depuis la base.
Base : `969f7ab` (la décision du propriétaire écrit `…cd565d4d5e2d…` ; le SHA réel est `969f7ab0486a977748cd565d4b5e2d0d6829ff98`, même préfixe).
**STATUT : T2 ET T3 EXÉCUTÉS. EN ATTENTE DE LA REVUE DU PROPRIÉTAIRE. T4 À T7 NON DÉMARRÉS.**

## 1. Commits et fichiers

| Commit | Contenu |
|---|---|
| `14f16bb` | T2 : 10 pages `fr/` et `en/` (réexport inchangé), registre +5 routes, matcher +5 entrées, tests |
| `4893064` | T3 : 4 pages `[slug]` (SSG borné), listes fermées `SERVICE_SLUGS` et `PARTNER_SLUGS`, matcher +2 entrées restreintes aux valeurs, tests |
| `a4493cd` | Correction : `StoreBadges.jsx` passe par l'adaptateur de liens ; divergence enregistrée dans `PORT_DIVERGENCES.md` (§5) |

Fichiers de code modifiés (exception E-b : ajouts seulement) : `src/proxy.js`, `src/lib/migrated-routes.js`, `src/port/components/ui/StoreBadges.jsx`. Aucun changement de contrôle d'accès, de session, de routes à jeton ni de layouts.

## 2. Routes

**Migrées (T2, statiques)** : `/confidentialite`, `/conditions`, `/creer-un-compte`, `/bienvenue`, `/partenaires/u-study`.
**Migrées (T3, liste fermée, SSG `dynamicParams = false`)** : `/services/:slug` (cybersecurite, developpement, design, infrastructure, maintenance) et `/partenaires/:slug` (lukondo, confismila).
**Exclues** : `/partenaires/h-learning` (hors M2-A, servie sans préfixe) ; les 6 routes à jeton ou code (D-03) ; `/`, `/fr`, `/en` (D-02) ; `/app`, `/dashboard`, `/settings`, `/admin`, `/agent` (T5, non commencé).

Le matcher passe de 8 à 15 entrées. Les deux entrées T3 ne contiennent que les valeurs de la liste (`/services/:slug(cybersecurite|…)`, `/partenaires/:slug(lukondo|confismila)`). Une valeur inconnue et `/partenaires/h-learning` n'atteignent donc jamais le proxy. Un test de contrat synchronise ces motifs avec les listes, et les listes avec les données.

Textes légaux : contenu identique, servi en français sous `/en/confidentialite` et `/en/conditions`. C'est une **limite linguistique documentée (D-11)**, pas une traduction.

## 3. Comportement en liste fermée (HTTP réel, `data/m2a-ckA/verif/t3-http.txt`)

| Cas | Résultat |
|---|---|
| `/services/design`, `/partenaires/confismila?x=1` | 307 vers `/fr/…`, requête conservée, `private, no-store`, sans cookie |
| `/fr/services/design`, `/en/partenaires/lukondo` | 200, `s-maxage=31536000`, cache HIT |
| `/services/inconnu`, `/partenaires/inconnu`, `/partenaires/h-learning` | 200, inchangés (route historique, aucune redirection) |
| `/fr/services/inconnu`, `/en/services/Design`, `/fr/partenaires/h-learning`, `/fr/services`, `/en/partenaires/lukondo/x` | 404, `no-store` |
| `/FR/conditions`, `/Fr/services/design`, `/EN/partenaires/lukondo`, `/xx/bienvenue` | 404 natif |
| 1 000 slugs invalides sous `/fr` et `/en` | **0 fichier créé** sous `.next` (3 598 avant et après) |

Relevé `verify-m2a` contre la référence T0 : les 9 routes du lot migrées passent de « nue 200 / préfixe 404 » à « nue 307 / préfixe 200 statique ». Les 5 routes T5 sont identiques à T0.

## 4. Tests et vérifications (sur `a4493cd`, build neuf)

| Contrôle | Résultat |
|---|---|
| vitest | **174 réussis, 0 échec, 0 ignoré**, aucun test supprimé (158 → 174 : +16 tests T2/T3) |
| `verify-routes` | 2 007 OK, 0 échec |
| `verify-m1` | 286 OK, 0 échec (serveur neuf ; voir §5, point 2) |
| `verify-m1-casse` | 25 OK, 0 échec (272 URL invalides) |
| `verify-private-routes` | 47 routes, **0 écart** de destination, 0 requête non-GET |
| `verify-m2a` (navigateur bureau et mobile) | 84 contrôles, 0 erreur de console, 0 erreur d'hydratation, 0 débordement |
| `verify-lang` | 78 OK, 0 échec |
| `verify-hydration` | 570 chargements (95 routes × 2 langues × 3), 0 erreur |
| `verify-m1-browser` | 61 OK, 0 échec (après correction, voir §5) |

Une seule modification d'un test existant : l'exemple de slug du test « contrat sur toutes les routes du manifeste » est maintenant pris par route (`/services` et `/partenaires` ont leur propre liste ; `/h` garde `learning`). Les compteurs passent de 8 à 15 motifs et de 7 à 14 routes préfixées.

## 5. Écarts rencontrés

1. **`verify-m1-browser` : 1 échec sur 61, corrigé.** Sur `/fr/infos`, les badges d'application de `StoreBadges` pointaient vers `/partenaires/u-study` (migrée en T2) par un `<a href>` simple. Le lien n'était pas préfixé, ce qui forçait une redirection du proxy et pouvait faire changer de langue. Les badges passent maintenant par `Link`, comme `ExploreServices.jsx` en M1. Divergence enregistrée ; 61/61 après correction. C'est le seul `<a href>` interne vers une route migrée dans `src/port`.
2. **`verify-m1` : 2 échecs ISR sur un serveur déjà utilisé**, sans défaut de l'application. Le test exige que la 1re requête sur `/fr|en/formations/1` ne soit pas un HIT. Or `verify-m1-browser` avait déjà rempli ce cache sur le même serveur. Sur un build et un serveur neufs, le résultat est 286/286.

## 6. Performance (C-08, protocole inchangé)

20 builds neufs (REF-S `3a5bffc`, REF-D `05ff2e0`, BASE `969f7ab`, T3 `a4493cd`, 5 de chaque) ; 5 tours ; 3 000 requêtes par point ; 20 et 100 connexions ; serveurs sur le CPU 0, client sur le CPU 1 ; 4 CPU. Le client est `bench4.mjs` : identique à `bench3.mjs` (T1), seule la liste des routes change. 2 200 points, 0 erreur (05:32 à 10:10 UTC). Sources et `BUILD_ID` identiques avant et après chaque phase. Seuils : débit ≥ 90 %, p95 ≤ 125 %.

**Phase A, pilotes contre REF-S** (débit / p95, médiane des 5 instances) :

| Point | BASE | T3 | T3 contre BASE |
|---|---|---|---|
| `/infos` à 20 | 77,0 / 155,5 ✗ | 96,3 / 122,8 | 125,1 / 79,0 |
| `/h/learning` à 20 | 313,8 / 37,2 | 350,5 / 36,2 | 111,7 / 97,4 |
| `/formations` à 20 | 120,8 / 82,0 | 127,7 / 79,1 | 105,7 / 96,5 |
| `/formations/1` à 20 | 337,8 / 33,5 | 329,9 / 37,4 | 97,6 / 111,8 |
| `/connexion` à 20 | 122,2 / 80,2 | 123,5 / 79,3 | 101,0 / 98,9 |
| `/compte` à 20 | 93,5 / 111,1 | 95,2 / 120,6 | 101,8 / 108,6 |
| `/infos` à 100 | 79,1 / 134,1 ✗ | 97,8 / 112,7 | 123,6 / 84,0 |
| `/h/learning` à 100 | 227,0 / 38,6 | 253,8 / 32,6 | 111,8 / 84,5 |
| `/formations` à 100 | 106,1 / 84,5 | 109,2 / 79,1 | 103,0 / 93,6 |
| `/formations/1` à 100 | 253,9 / 36,3 | 243,3 / 37,7 | 95,8 / 103,7 |
| `/connexion` à 100 | 107,5 / 82,5 | 117,1 / 77,2 | 109,0 / 93,6 |
| `/compte` à 100 | 97,2 / 108,2 | **87,8 / 103,9 ✗** | 90,3 / 96,1 |

BASE 2/12 dépassements, T3 1/12. Par instance : BASE 2, 2, 2, 2, 3 ; T3 1, 2, 1, 0, 3. Dispersion du débit entre instances (moyenne / max) : REF-S 14,5 / 30,5 % ; BASE 14,2 / 35,3 % ; T3 20,2 / 35,0 %.
`/interpretation` (T3 `/fr` contre BASE sans préfixe) : débit 375,7 % et 275,6 %, p95 34,5 % et 32,5 %.

**Phase B, P3 et neutres contre REF-D** : BASE 0/6, T3 0/6. Débit de T3 entre 93,3 et 97,9 %, p95 entre 99,6 et 105,5 %. T3 contre BASE : débit entre 96,5 et 101,9 %. Aucun effet du matcher élargi.

**Phase C, nouvelles routes** (T3 `/fr` statique contre BASE sans préfixe) : débit de 317 à 480 %, p95 de 25 à 31 % sur les 7 routes et les 2 niveaux de connexions. Aucun dépassement.

**Coût cumulé des 7 entrées M2-A du matcher (T3 contre BASE)** : aucune baisse cohérente sur les routes P3/neutres (phase B) ni sur 5 des 6 pilotes. Seule exception : `/compte` à 100 connexions (90,3 %).

## 7. Statut des réserves

| Réserve | C1 (T1) | C2 (T1) | Point A (T3) | Statut |
|---|---|---|---|---|
| 1. `/infos` à 20 (M1) | ✗ 84,6 % | ✗ 95,1 % / p95 126,0 % | 96,3 % / 122,8 % | **Ouverte.** Dans les seuils cette fois, mais pas de façon régulière ; BASE toujours en dépassement (77,0 %) |
| 2. `/infos` à 100 (récurrent) | ✗ 86,3 % | ✗ 80,1 % | 97,8 % / 112,7 % | **Ouverte, suivie.** BASE toujours en dépassement (79,1 %) |
| 3. `/money/facture/EX-1` à 100 (M1) | 102,2 % | 95,5 % | 93,3 % / 105,5 % | **Maintenue.** Dans les seuils pour la 3e fois |
| 4. `/compte` à 100 (surveillance) | 96,2 % | ✗ 87,9 % | **✗ 87,8 %** (BASE 97,2 %) | **Reproduit** : 2e dépassement sur 3 campagnes, sur le build M2-A seulement |

Point 4 en détail : débit de T3 par instance 748, 699, 694, 782, 655 req/s ; BASE 774, 736, 836, 853, 695 ; REF-S 796, 706, 816, 744, 861. Les plages se chevauchent davantage qu'en C2. L'écart reste sous 10 % contre BASE (90,3 %), la page `/compte` n'a pas changé, et `/compte` à 20 connexions est au niveau de BASE. La cause n'est pas établie, et je n'ai ni corrigé ni investigué. **Je le présente comme un dépassement reproduit, à qualifier par le propriétaire** : je ne peux pas encore dire s'il s'agit d'une régression confirmée.

C-08 n'est **pas** pleinement satisfait. Seuils inchangés.

## 8. Limites

Mesures locales (générateur et serveurs sur la même machine, 4 CPU, `next start`, backend non branché). Elles ne décrivent pas la production. Les routes `/en` des nouvelles pages n'ont pas été mesurées (structure identique à `/fr`, mesurée en T1 pour `/interpretation`). La phase C n'a pas de référence REF : la comparaison se fait contre l'état actuel sans préfixe, comme pour T1.

## 9. Décisions attendues

1. Qualifier `/compte` à 100 connexions (2 dépassements sur 3 campagnes, uniquement sur les builds M2-A) : surveillance continue, investigation isolée sans correctif avant T4, ou arrêt.
2. Valider la correction de `StoreBadges` (`a4493cd`), qui relève de la navigation et a été traitée dès T2 parce qu'elle bloquait un contrôle obligatoire.
3. Autoriser, ou non, la suite : **T4 (layouts par langue des coques `(site)`, `(console)`, `(app)`)**, puis T5 et T6 jusqu'au point de contrôle B.

Données : `docs/m3/data/m2a-ckA/verif/` (vérifications) et `docs/m3/data/m2a-ckA/c08/` (scripts, données brutes, analyses, empreintes).
