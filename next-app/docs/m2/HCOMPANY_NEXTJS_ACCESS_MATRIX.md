# HCOMPANY — Matrice des accès Next.js (revue D-M2-03)

Date : 3 décembre 2026 · Branche : `nextjs-m2-routes-layouts` · Périmètre : les **94 pages** du manifeste M2
Statut : **proposition pour validation du propriétaire — aucune classification n'est définitivement approuvée.** Aucune session, permission ni garde n'est implémentée (réservé à M3).

## 1. Méthode et limites

Pour chaque page, trois sources ont été croisées :

1. **Garde du frontend Vite** : lecture statique du fichier de page et de ses composants (`*AuthGate`, redirection si non connecté, `requireAuth()`, rôles cités, invitation à se connecter).
2. **Niveau exigé par le backend** (autorité réelle) : 505 endpoints FastAPI extraits par analyse du code (`Depends(get_current_user | get_current_admin | require_admin_confirmed | get_current_partner | get_current_agent | get_optional_user)`), mis en correspondance avec les appels `api.*` de la page.
3. **Nature des données** affichées ou manipulées (déduite du module et des appels).

Limites assumées :

- La correspondance appel ↔ endpoint est **indicative** : elle peut rater des appels (alias, composants partagés) ou en attribuer à tort ; les appels de favoris, présents dans des cartes partagées, sont ignorés. Les décisions reposent surtout sur les gardes frontend, recoupées par le backend. Exemple connu : pour `/restaurant/pro`, une écriture est rattachée à « admin » alors qu'il s'agit très probablement d'une collision de chemins ; ces cas ne modifient aucune décision.
- Les contrôles faits **à l'intérieur** des handlers backend (propriété d'un objet, module partenaire via `require_module`, rôle fonctionnel vendeur/hôte) ne sont pas visibles dans cette analyse.
- Rien n'a été testé avec une vraie session (interdit à ce stade). Aucune requête n'a été envoyée au backend de production.

Vocabulaire : *public* (aucun compte), *privé* (tout utilisateur connecté), *administrateur*, *agent* (agent ou administrateur), *partenaire* (dossier partenaire approuvé). Les pages « pro » (vendeur, hôte, opérateur…) sont *privées* avec un rôle fonctionnel contrôlé par le backend.

## 2. Synthèse

| Classification | M2 (provisoire) | Proposée |
|---|---|---|
| public | 47 | 45 |
| privé | 44 | 45 |
| partenaire | 1 | 2 |
| agent | 1 | 1 |
| administrateur | 1 | 1 |
| **Total** | **94** | **94** |

Statut de la revue : **83 confirmées**, **2 modifiées**, **9 incertaines** (décision du propriétaire requise).

Constats transversaux :

- Beaucoup de pages **publiques** protègent seulement l'**action** (réserver, commander, avis, favoris) : l'utilisateur est renvoyé vers `/connexion` avec `redirectTo`. Ce comportement doit être reproduit au niveau de l'action en M3, pas au niveau de la route.
- Le **backend reste l'autorité** : toutes les données privées exigent un jeton (401/403). Une garde frontend manquante n'expose donc pas de données, mais dégrade l'expérience.
- `/dashboard` dépend d'un **dossier partenaire approuvé**, pas du seul `role=partner` ; `/agent` accepte aussi les administrateurs ; `/admin` exige en plus le jeton de confirmation administrateur.

## 3. Classifications modifiées par rapport à M2

| Route | M2 | Proposée | Raison |
|---|---|---|---|
| `/transport/colis/:id` | public | privé | Le formulaire d'envoi de colis est enveloppé dans `TransportAuthGate` côté Vite : la classification « public » était erronée. |
| `/restaurant/commandes/:code` | public | privé | Le détail de commande est enveloppé dans `RestoAuthGate` et lit `resto.order` (backend : utilisateur connecté). « public » était erroné. |

## 4. Classifications incertaines — décisions attendues

| Route | M2 | Proposée (provisoire) | Question au propriétaire / point à trancher |
|---|---|---|---|
| `/app/money` | privé | privé | Même composant que `/money` (version intégrée à `/app`) : même doute. |
| `/money` | privé | privé | `requireAuth()` n'intervient qu'au moment d'envoyer/demander : la page (comparateur, corridors publics) semble consultable sans compte. Propose « public (consultation) + actions privées ». |
| `/money/agent` | privé | privé | Redirection de connexion présente, mais les appels identifiés (`compare`, `quote`, `corridors`) sont publics côté backend ; le sens exact de « agent » (rôle `agent` ou agent de transfert) n'est pas établi. |
| `/formations/inscription` | privé | privé | CONFLIT : la page Vite impose la connexion, alors que le backend accepte l'inscription sans compte (`get_optional_user`, « formulaire public »). Décision métier requise. |
| `/formations/:id/regarder/:lessonId` | privé | privé | Redirection de connexion et sauvegarde de progression connectée ; à confirmer si certaines leçons d'aperçu sont publiques. |
| `/paiement/:offerId` | privé | partenaire | Garde de connexion côté Vite ; écritures identifiées de niveau `partenaire` (offre pour partenaire approuvé). À confirmer : réservé aux partenaires approuvés ou à tout utilisateur connecté ? |
| `/shopping/suivi` | public | public | Suivi par code de commande sans compte : la protection repose sur le secret du code. À confirmer côté backend (code + téléphone ? limitation de débit ?). |
| `/shopping/agence` | privé | privé | Garde `AuthGate`, mais le rôle fonctionnel exact (personnel d'agence) n'est pas établi côté frontend. |
| `/restaurant/panier` | privé | privé | Panier local (`foodCart`) mais page avec lien de connexion et redirection : à vérifier si la consultation du panier est possible sans compte (seul le paiement exigerait un compte). |

## 5. Matrice complète (94 pages)

Légende des statuts : ✔ confirmée · ✎ modifiée · ? incertaine. « FE » = preuve côté frontend Vite ; « BE » = niveau backend des appels identifiés.

### Module `infos` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/infos` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : écriture : public/user | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |

### Module `dashboard` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/dashboard` | partenaire | ✔ | Partenaire approuvé | FE : redirection/blocage si non connecté ; BE : lecture : public/user/partner; écriture : user/partner | Élevé : dossier et facturation partenaire | Élevé si la garde M3 est contournée ; le backend reste l'autorité (403). | Le backend (`get_current_partner`) exige un dossier partenaire **approuvé**, pas seulement `role=partner`. |

### Module `app` (6)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/app` | public | ✔ | Tous (aucun compte requis) | FE : redirection/blocage si non connecté ; BE : lecture : public/user | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/app/money` | privé | ? | Tout utilisateur connecté | FE : `requireAuth()` sur les actions; rôles cités : client ; BE : lecture : public/user; écriture : user | Élevé : transferts, factures, montants | Moyen : classification à trancher ; une erreur exposerait la page ou bloquerait des visiteurs légitimes. | Même composant que `/money` (version intégrée à `/app`) : même doute. |
| `/app/factures` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté; rôles cités : client ; BE : lecture : public/user; écriture : user | Élevé : transferts, factures, montants | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/app/transport` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/app/colis` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/app/logement` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |

### Module `money` (4)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/money/facture/:code` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté; rôles cités : client ; BE : lecture : public/user; écriture : user | Élevé : transferts, factures, montants | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/money` | privé | ? | Tout utilisateur connecté | FE : `requireAuth()` sur les actions; rôles cités : client ; BE : lecture : public/user; écriture : user | Élevé : transferts, factures, montants | Moyen : classification à trancher ; une erreur exposerait la page ou bloquerait des visiteurs légitimes. | `requireAuth()` n'intervient qu'au moment d'envoyer/demander : la page (comparateur, corridors publics) semble consultable sans compte. Propose « public (consultation) + actions privées ». |
| `/money/demande/:code` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : lecture : public/user; écriture : user | Élevé : transferts, factures, montants | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/money/agent` | privé | ? | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : lecture : public/user; écriture : user | Élevé : transferts, factures, montants | Moyen : classification à trancher ; une erreur exposerait la page ou bloquerait des visiteurs légitimes. | Redirection de connexion présente, mais les appels identifiés (`compare`, `quote`, `corridors`) sont publics côté backend ; le sens exact de « agent » (rôle `agent` ou agent de transfert) n'est pas établi. |

### Module `demande-partenariat` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/demande-partenariat` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : lecture : public; écriture : user | Élevé : dossier et facturation partenaire | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |

### Module `settings` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/settings` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : lecture : user | Élevé : profil, e-mail, téléphone | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |

### Module `compte` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/compte` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté; rôles cités : partner ; BE : lecture : user | Élevé : profil, e-mail, téléphone | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Redirection de connexion ; une section propre aux partenaires est conditionnelle (`role === partner`). |

### Module `admin` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/admin` | administrateur | ✔ | Administrateur (+ confirmation) | FE : redirection/blocage si non connecté; rôles cités : admin ; BE : lecture : public/agent/admin/admin+confirm; écriture : admin/admin+confirm | Très élevé : tous les utilisateurs, paiements, paramètres | Élevé si la garde M3 est contournée ; le backend reste l'autorité (403). | Backend : `admin` ; la plupart des écritures exigent en plus le jeton de confirmation (`require_admin_confirmed`, `AdminConfirmGate` côté Vite). |

### Module `agent` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/agent` | agent | ✔ | Agent ou administrateur | FE : redirection/blocage si non connecté; rôles cités : admin, agent ; BE : lecture : agent; écriture : agent | Élevé : dossiers partenaires (pièces d'identité), file de revue | Élevé si la garde M3 est contournée ; le backend reste l'autorité (403). | Backend : `agent` **ou** `admin`. |

### Module `services` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/services/:slug` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |

### Module `h` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/h/:slug` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : écriture : public/user | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |

### Module `formations` (7)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/formations` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/formations/inscription` | privé | ? | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : écriture : optional | Moyen : abonnement, progression, paiement | Moyen : classification à trancher ; une erreur exposerait la page ou bloquerait des visiteurs légitimes. | CONFLIT : la page Vite impose la connexion, alors que le backend accepte l'inscription sans compte (`get_optional_user`, « formulaire public »). Décision métier requise. |
| `/formations/bouquets` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/formations/bouquets/:code/paiement` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : écriture : user | Moyen : abonnement, progression, paiement | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/formations/mon-bouquet` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : lecture : user; écriture : user | Moyen : abonnement, progression, paiement | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/formations/:id` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/formations/:id/regarder/:lessonId` | privé | ? | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : écriture : user | Moyen : abonnement, progression, paiement | Moyen : classification à trancher ; une erreur exposerait la page ou bloquerait des visiteurs légitimes. | Redirection de connexion et sauvegarde de progression connectée ; à confirmer si certaines leçons d'aperçu sont publiques. |

### Module `partenaires` (3)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/partenaires/h-learning` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/partenaires/u-study` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/partenaires/:slug` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : écriture : public | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |

### Module `connexion` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/connexion` | public | ✔ | Tous (visiteur) — comportement si déjà connecté à reproduire en M3 | FE : rôles cités : admin, agent, partner; invite à se connecter ; BE : aucun appel identifié | Élevé : identifiants, codes OTP, jetons de réinitialisation | Faible. | Contenu public, sans appel protégé identifié. |

### Module `connexion-qr` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/connexion-qr` | public | ✔ | Tous (visiteur) — comportement si déjà connecté à reproduire en M3 | FE : invite à se connecter ; BE : écriture : public | Élevé : identifiants, codes OTP, jetons de réinitialisation | Faible. | Contenu public, sans appel protégé identifié. |

### Module `scanner` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/scanner` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : lecture : user; écriture : user | Élevé : approbation de connexion par QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |

### Module `qr` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/qr/:code` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : lecture : user; écriture : user | Élevé : approbation de connexion par QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |

### Module `creer-un-compte` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/creer-un-compte` | public | ✔ | Tous (visiteur) — comportement si déjà connecté à reproduire en M3 | FE : invite à se connecter ; BE : aucun appel identifié | Élevé : identifiants, codes OTP, jetons de réinitialisation | Faible. | Contenu public, sans appel protégé identifié. |

### Module `verifier` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/verifier` | public | ✔ | Tous (visiteur) — comportement si déjà connecté à reproduire en M3 | FE : rôles cités : admin, agent, partner; invite à se connecter ; BE : aucun appel identifié | Élevé : identifiants, codes OTP, jetons de réinitialisation | Faible. | Contenu public, sans appel protégé identifié. |

### Module `mot-de-passe-oublie` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/mot-de-passe-oublie` | public | ✔ | Tous (visiteur) — comportement si déjà connecté à reproduire en M3 | FE : invite à se connecter ; BE : aucun appel identifié | Élevé : identifiants, codes OTP, jetons de réinitialisation | Faible. | Contenu public, sans appel protégé identifié. |

### Module `nouveau-mot-de-passe` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/nouveau-mot-de-passe` | public | ✔ | Tous (visiteur) — comportement si déjà connecté à reproduire en M3 | FE : aucune garde trouvée ; BE : aucun appel identifié | Élevé : identifiants, codes OTP, jetons de réinitialisation | Faible. | Accès par lien e-mail contenant un jeton à usage unique. |

### Module `oauth-callback` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/oauth-callback` | public | ✔ | Tous (visiteur) — comportement si déjà connecté à reproduire en M3 | FE : redirection/blocage si non connecté; rôles cités : admin, agent, partner ; BE : aucun appel identifié | Très élevé : jetons d'accès dans le fragment d'URL | Élevé : fuite de jeton si rendu côté serveur ou journalisé. | Doit rester **100 % client** (jetons dans le fragment d'URL, jamais côté serveur). |

### Module `paiement` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/paiement/:offerId` | privé → **partenaire** | ? | Partenaire approuvé | FE : redirection/blocage si non connecté ; BE : lecture : user; écriture : partner | Élevé : dossier et facturation partenaire | Moyen : classification à trancher ; une erreur exposerait la page ou bloquerait des visiteurs légitimes. | Garde de connexion côté Vite ; écritures identifiées de niveau `partenaire` (offre pour partenaire approuvé). À confirmer : réservé aux partenaires approuvés ou à tout utilisateur connecté ? |

### Module `interpretation` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/interpretation` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |

### Module `shopping` (15)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/shopping` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/shopping/accueil` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : optional | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/shopping/produits` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/shopping/produit/:id` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public/optional | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/shopping/boutique/:slug` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/shopping/panier` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : public | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/shopping/commande` | privé | ✔ | Tout utilisateur connecté | FE : invite à se connecter ; BE : lecture : public; écriture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Aucune garde globale trouvée, mais la page propose la connexion et `shop.checkout` exige un utilisateur connecté (backend). |
| `/shopping/mes-commandes` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/shopping/mes-commandes/:code` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : user; écriture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/shopping/suivi` | public | ? | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public | Moyen à élevé : commandes, réservations, adresses, billets, QR | Moyen : classification à trancher ; une erreur exposerait la page ou bloquerait des visiteurs légitimes. | Suivi par code de commande sans compte : la protection repose sur le secret du code. À confirmer côté backend (code + téléphone ? limitation de débit ?). |
| `/shopping/favoris` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/shopping/vendre` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : redirection/blocage si non connecté ; BE : lecture : public/user; écriture : user | Élevé : ventes, réservations et coordonnées des clients | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |
| `/shopping/vendeur` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Élevé : ventes, réservations et coordonnées des clients | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |
| `/shopping/vendeur/produit/:id` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Élevé : ventes, réservations et coordonnées des clients | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |
| `/shopping/agence` | privé | ? | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : partner; écriture : partner | Faible : contenu public (catalogue, informations) | Moyen : classification à trancher ; une erreur exposerait la page ou bloquerait des visiteurs légitimes. | Garde `AuthGate`, mais le rôle fonctionnel exact (personnel d'agence) n'est pas établi côté frontend. |

### Module `transport` (10)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/transport` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : user | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/transport/recherche` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : user | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/transport/trajet/:id` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : user | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/transport/reserver/:id` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public; écriture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/transport/mes-billets` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/transport/mes-billets/:code` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/transport/agence` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Élevé : ventes, réservations et coordonnées des clients | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |
| `/transport/colis` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : user | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/transport/colis/:id` | public → **privé** | ✎ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public; écriture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Moyen : sous-classée « public » dans M2 ; corrigée dans la proposition. | Le formulaire d'envoi de colis est enveloppé dans `TransportAuthGate` côté Vite : la classification « public » était erronée. |
| `/transport/mes-colis` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |

### Module `restaurant` (11)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/restaurant` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : user/admin | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/restaurant/recherche` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : user/admin | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/restaurant/r/:slug` | public | ✔ | Tous (aucun compte requis) | FE : redirection/blocage si non connecté ; BE : lecture : public; écriture : user/admin | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/restaurant/mes-reservations` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user/admin | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/restaurant/pro` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : garde de module (`*AuthGate`) ; BE : lecture : public/admin; écriture : user/admin | Élevé : ventes, réservations et coordonnées des clients | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |
| `/restaurant/pro/commandes` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user/admin | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |
| `/restaurant/pro/avis` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user/admin | Élevé : ventes, réservations et coordonnées des clients | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |
| `/restaurant/plats` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : user/admin | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/restaurant/panier` | privé | ? | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : lecture : public; écriture : public/user/admin | Moyen à élevé : commandes, réservations, adresses, billets, QR | Moyen : classification à trancher ; une erreur exposerait la page ou bloquerait des visiteurs légitimes. | Panier local (`foodCart`) mais page avec lien de connexion et redirection : à vérifier si la consultation du panier est possible sans compte (seul le paiement exigerait un compte). |
| `/restaurant/commandes` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user/admin | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/restaurant/commandes/:code` | public → **privé** | ✎ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user/admin | Moyen à élevé : commandes, réservations, adresses, billets, QR | Moyen : sous-classée « public » dans M2 ; corrigée dans la proposition. | Le détail de commande est enveloppé dans `RestoAuthGate` et lit `resto.order` (backend : utilisateur connecté). « public » était erroné. |

### Module `tourisme` (5)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/tourisme` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : user | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/tourisme/recherche` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public; écriture : user | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/tourisme/t/:slug` | public | ✔ | Tous (aucun compte requis) | FE : redirection/blocage si non connecté ; BE : lecture : public; écriture : user | Faible : contenu public (catalogue, informations) | Faible. | Page consultable sans compte ; certaines actions (favoris, réservation, avis) exigent une connexion (garde au niveau de l'action). |
| `/tourisme/mes-reservations` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/tourisme/pro` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Élevé : ventes, réservations et coordonnées des clients | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |

### Module `logement` (10)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/logement` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public/optional | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/logement/recherche` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/logement/s/:slug` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public/optional; écriture : public | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/logement/reserver/:slug` | privé | ✔ | Tout utilisateur connecté | FE : redirection/blocage si non connecté ; BE : lecture : public/optional; écriture : public/user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/logement/mes-sejours` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/logement/mes-sejours/:code` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/logement/favoris` | privé | ✔ | Tout utilisateur connecté | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user | Moyen à élevé : commandes, réservations, adresses, billets, QR | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Garde frontend et niveau backend concordants. |
| `/logement/hote-profil/:id` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : lecture : public/optional | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |
| `/logement/hote` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Élevé : ventes, réservations et coordonnées des clients | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |
| `/logement/hote/logement/:id` | privé | ✔ | Utilisateur connecté disposant du rôle fonctionnel vendeur/hôte/opérateur/restaurateur (vérifié par le backend) | FE : garde de module (`*AuthGate`) ; BE : lecture : public/user; écriture : user | Élevé : ventes, réservations et coordonnées des clients | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Le module partenaire requis est contrôlé par le backend (`require_module`) : la page affiche une erreur « module » en cas de 403. |

### Module `bienvenue` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/bienvenue` | privé | ✔ | Tout utilisateur connecté | FE : rôles cités : admin, agent, partner ; BE : écriture : user | Élevé : profil, e-mail, téléphone | Faible à moyen : le backend refuse les données sans session (401) ; risque = affichage d'une coque vide ou d'un redirect incorrect. | Onboarding après inscription : aucune garde de composant, mais `onboarding.submit` exige un utilisateur connecté ; le contenu dépend du rôle. |

### Module `confidentialite` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/confidentialite` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |

### Module `conditions` (1)

| Route | Actuelle → Proposée | Statut | Rôle autorisé | Justification (FE ; BE) | Données sensibles | Risque d'accès incorrect | Décision / note |
|---|---|---|---|---|---|---|---|
| `/conditions` | public | ✔ | Tous (aucun compte requis) | FE : aucune garde trouvée ; BE : aucun appel identifié | Faible : contenu public (catalogue, informations) | Faible. | Contenu public, sans appel protégé identifié. |

## 6. Recommandations pour M3 (aucune implémentation ici)

1. Brancher `canAccess` sur la vraie session et conserver la règle « refus par défaut ».
2. Garder le **contrôle au niveau de l'action** pour les pages publiques à actions protégées (redirection avec `redirectTo`).
3. Pour les pages pro, ne protéger la route que par « connecté » et afficher l'erreur « module requis » sur 403, comme Vite.
4. Reproduire `AdminConfirmGate` et le jeton de confirmation administrateur sans les anticiper avant M3.
5. `/oauth-callback` : composant 100 % client.
6. Trancher les 9 points incertains avant de figer `access` dans `routes-manifest.js`.

*Analyse produite par script (reproductible) à partir de `src/App.jsx`, des pages Vite et des routeurs FastAPI. Données brutes conservées dans le dossier de travail de la session.*