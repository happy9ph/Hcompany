# M3 Phase 1 — Inventaire des classifications d'accès incertaines (D-08)

4 décembre 2026. **Aucune protection n'a été modifiée.** Ce document propose ; le propriétaire valide avant toute modification.
Sources : matrice M2 (`docs/m2/HCOMPANY_NEXTJS_ACCESS_MATRIX.md`), code Vite (`src/App.jsx`), observation en navigateur sur la branche M3 (sans session, API neutralisée ; relevé brut : `data/private-routes-no-session-2026-12-04.json`).
Limite : le comportement « avec session » de Vite n'a pas pu être observé (aucune connexion réelle autorisée) ; il est déduit du code et de la matrice M2.

## 1. Les 9 routes incertaines
| # | Route | Comportement actuel dans Vite | Usage fonctionnel | Classification M2 | **Proposée** | Justification | Conséquences sur authentification / autorisations |
|---|---|---|---|---|---|---|---|
| 1 | `/money` | Page consultable ; `requireAuth()` n'intervient qu'à l'envoi ou à la demande. Observé sans session : la page de comparaison s'affiche (taux, montants) | Comparer taux et frais, envoyer ou demander de l'argent | privé | **Publique (consultation) + actions privées** | Backend : lecture publique, écriture utilisateur. Un visiteur peut voir les taux avant de s'inscrire (valeur d'acquisition) | La page ne doit plus être « gardée » ; seules les actions d'envoi/demande exigent une session. Aucun changement de backend |
| 2 | `/app/money` | Même composant, version intégrée à l'application | Idem | privé | **Publique + actions privées** (comme `/money`) | Même composant | Identique ; décision commune avec `/money` |
| 3 | `/money/agent` | Redirige vers la connexion sans session (observé). Appels `compare`, `quote`, `corridors` publics côté backend | Espace « agent » H-Money ; sens exact non établi (rôle `agent` ou agent de transfert) | privé | **Privée (connecté) en attendant la définition du rôle** | Ne pas inventer un rôle : conserver le comportement actuel | Si le rôle `agent` est exigé : contrôle de rôle à vérifier côté backend (lecture seule) avant de le promettre au frontend |
| 4 | `/formations/inscription` | Exige la connexion (invitation de connexion observée) ; le backend accepte l'inscription **sans compte** (`get_optional_user`) | Inscription à une formation en présentiel | privé | **À trancher (décision métier)** ; à défaut **privée** (comportement actuel) | Conflit frontend/backend : seul le propriétaire sait si l'inscription anonyme est voulue | Si publique : retirer la garde frontend, vérifier limitation de débit et anti-abus. Si privée : aucun changement |
| 5 | `/formations/:id/regarder/:lessonId` | Réservée aux connectés ; observé : sans cours chargé, retour à `/formations`. Progression enregistrée si connecté | Lecture d'une leçon vidéo | privé | **Privée** (option : leçons d'aperçu publiques si le catalogue les marque) | Les vidéos sont décrites comme gratuites « sans compte obligatoire » sur la page formations : possible incohérence à confirmer | Si leçons publiques : garde conditionnelle par leçon, progression seulement pour connectés |
| 6 | `/paiement/:offerId` | Redirige vers la connexion (observé) ; écritures identifiées de niveau `partenaire` | Paiement d'une offre pour partenaire | privé | **Partenaire approuvé** | Écritures backend de niveau partenaire | Nécessite un contrôle « partenaire approuvé » en plus de la session ; aujourd'hui tout connecté atteint la page |
| 7 | `/restaurant/panier` | **Affiche le panier local sans session** (observé) ; le paiement exigerait un compte | Voir et modifier le panier de plats | privé | **Publique (consultation du panier local) + paiement privé** | Panier stocké localement ; lecture backend publique | Retirer la garde de page ; garder `requireAuth` au moment de payer/commander |
| 8 | `/shopping/suivi` | Aucune garde ; suivi par code de commande | Suivre une commande avec son code | public | **Publique avec secret (code)** — sous réserve d'une vérification backend | La protection repose sur le secret du code | À vérifier côté backend (lecture seule) : code seul ou code + téléphone, limitation de débit. Sinon risque d'énumération |
| 9 | `/shopping/agence` | Garde de module ; rôle exact (personnel d'agence) inconnu côté frontend ; backend : lecture/écriture « partenaire » | Gestion côté agence de livraison | privé | **Partenaire** (provisoire, à confirmer avec la définition du rôle « agence ») | Niveau backend = partenaire | Contrôle de rôle à prévoir ; aujourd'hui tout connecté |

## 2. La route `/`
| | |
|---|---|
| Vite | `RootGate` : attend l'état de session ; redirige vers `homeFor(user)` si connecté, sinon vers `/app` |
| Usage | Point d'entrée du site |
| Next actuel | Page technique temporaire M1 (à supprimer avant production) |
| **Proposée** | **Publique — redirection** : visiteur sans session → `/app` ; utilisateur connecté → page d'accueil de son rôle (`homeFor`) |
| Justification | Reproduit le comportement Vite |
| Conséquences | La partie « connecté » exige le fournisseur Utilisateur réel : à brancher plus tard (Phases ultérieures). En Phase 1 seule la redirection vers `/app` est faisable, sans session |

## 3. Observations hors des 9 (pour information, non modifiées)
Relevées pendant la vérification D-07 ; classées « privé » par M2 mais affichant un contenu sans invitation de connexion :
| Route | Observé sans session | Question |
|---|---|---|
| `/bienvenue` | Écran d'accueil de personnalisation (étapes, bouton « Commencer ») | Réservé aux nouveaux comptes ? Serait-elle publique ? |
| `/demande-partenariat` | Message « Il manque le lien de demande… nous contacter » (accès par lien personnel) | Accès par lien à jeton : ni public ni connecté au sens strict |
| `/shopping/commande` | Panier vide, « Continuer mes achats » | Même cas que `/restaurant/panier` |
| `/shopping/vendre` | Page de présentation « Vendre en ligne » avec bouton « Créer ma boutique » | Page marketing : probablement publique ; l'action est privée |

## 4. Décisions demandées
Pour chacune des 9 routes et `/` : accepter la classification proposée, en choisir une autre, ou demander une vérification backend. Les routes 4, 5, 6, 9 appellent une décision métier ; les routes 1, 2, 7, 8 une confirmation de principe ; la route 3 la définition du rôle « agent ».
Après validation seulement : mise à jour de `routes-manifest.js`, des gardes et des tests (plan, étape 8).
