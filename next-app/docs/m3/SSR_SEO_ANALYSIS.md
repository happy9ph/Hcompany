# M3 Phase 1 — Rendu côté client : analyse SEO, performance, compromis

Mesures du 4 décembre 2026, build de production local (`next start`), Chromium headless, viewport mobile 390 px, sans réseau externe. Chiffres **non compressés** (la production compresse en gzip/brotli, environ 3× moins).

## 1. Situation actuelle
| Groupe | Rendu | Pages |
|---|---|---|
| `(home)` | Serveur + hydratation | `/infos` |
| `(port)` et `app/app` | **Client uniquement** (`ClientOnly`) : le serveur envoie la coque vide + `<title>` | 89 pages portées |
| `(site)`, `(auth)`, `(console)` | Serveur (gabarits) | 4 aperçus + pages techniques |

Pourquoi le rendu client : les composants portés de Vite lisent langue, heure, fuseau et `navigator` pendant le rendu, et l'auto-traduction modifie le DOM. Rendu serveur + client donnaient des erreurs d'hydratation React #418 **différentes à chaque exécution** (course avec l'auto-traduction). Le rendu client les supprime ; les pages ont été vérifiées sans erreur.

## 2. Mesures
| Page | HTML initial | Texte visible dans le HTML | `<h1>` dans le HTML | JS chargé | Total chargé | FCP |
|---|---|---|---|---|---|---|
| `/infos` (serveur) | 15 Ko | 451 car. (écran d'intro seulement) | non | ≈ 1 075 Ko | ≈ 1 690 Ko | ≈ 170 ms |
| `/formations` (client) | 10 Ko | 51 car. | non | ≈ 1 060 Ko | ≈ 1 440 Ko | ≈ 340 ms |
| `/partenaires/u-study` (client) | 11 Ko | 50 car. | non | ≈ 1 155 Ko | ≈ 1 540 Ko | ≈ 290 ms |
| `/dashboard` (gabarit serveur) | 44 Ko | 796 car. | oui | ≈ 1 330 Ko | ≈ 1 680 Ko | ≈ 180 ms |

Constats :
1. **L'accueil n'apporte pas de vrai gain SEO aujourd'hui** : son contenu n'apparaît qu'après l'écran d'intro animé (`fontsReady`, `minTimeElapsed`, squelettes de révélation). Le HTML serveur ne contient que l'intro.
2. **Toutes les pages chargent ≈ 1 Mo de JS** : les fournisseurs globaux (langue + dictionnaires FR/EN, région, panier, assistant, promo) sont dans le même lot.
3. Les titres de page sont fournis par le serveur (`metadata`) ; les titres traduits sont remplacés côté client par HeadManager.
4. **Aucune page n'est indexable pour l'instant** : `robots: noindex` est global (décision M2). Le SEO est donc une conséquence future, pas un défaut actuel.

## 3. Conséquences du rendu client
| Sujet | Effet |
|---|---|
| SEO | Les robots modernes exécutent le JS, mais l'indexation est plus lente et moins fiable ; aucun aperçu de lien social (Open Graph) utile ; pas de contenu pour les robots sans JS. |
| Chargement initial | Page blanche jusqu'à exécution du JS (≈ 0,3 s en local ; plus sur réseau mobile lent en Zambie). |
| Performance | Pas pire que Vite (même modèle SPA) ; pas meilleur non plus. |
| Accessibilité | Sans JS, rien d'affichable. |
| Robustesse | Plus d'écart d'hydratation. |

## 4. Recommandations (à valider par le propriétaire avant toute décision définitive)
| # | Recommandation | Gain | Coût / risque |
|---|---|---|---|
| R1 | **Pages publiques à fort enjeu SEO** (accueil, services, partenaires, formations, légales) : rendre le contenu côté serveur et ne laisser côté client que ce qui dépend du navigateur (langue, animations, panier). | SEO réel, FCP | Refonte ciblée de chaque page ; langue à lire dans un cookie côté serveur |
| R2 | Accueil : afficher le contenu au rendu serveur, avec l'intro animée en **surcouche** qui se retire (amélioration progressive). | SEO accueil | Faible |
| R3 | **Pages privées** (comptes, paiements, tableaux de bord) : rester en rendu client ; aucun besoin SEO. | — | Aucun |
| R4 | Langue : lire le cookie `hc_lang` côté serveur (au lieu de `navigator.language`) pour que serveur et client rendent la même langue. | Supprime la cause principale d'écart | Faible |
| R5 | Découper les fournisseurs : charger assistant, promo et dictionnaire anglais à la demande. | −30 à −40 % de JS initial | Moyen |
| R6 | Remplacer l'auto-traduction DOM par des dictionnaires complets. | Fin des courses d'hydratation | Élevé (traduction exhaustive) |
| R7 | Métadonnées dédiées (titre, description, Open Graph) par page publique, en FR. | SEO, partage | Faible, contenu à fournir |

Décision à prendre : **A** garder le rendu client partout pour l'instant (Phase 1) et appliquer R1–R4 par module en Phases 2–4 ; **B** traiter R1/R2/R4 avant la clôture de la Phase 1 (retarde la clôture).
Recommandation : **A**, avec R2 et R4 en premier.

## 5. Garde-fous
- Aucune réintroduction d'erreur d'hydratation pour améliorer le SEO : un passage au rendu serveur d'une page n'est accepté que si 0 erreur de console sur 3 chargements consécutifs.
- Cette architecture n'est **pas** présentée comme définitive pour Hcompany.
