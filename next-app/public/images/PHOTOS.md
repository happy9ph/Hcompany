# Images — registre, licences et emplacements à remplir

Statut au 4 décembre 2026 (M3 Phase 1). **Aucune image de banque n'a été intégrée.**

## Pourquoi rien n'est intégré
Le sandbox de développement n'a accès qu'à un petit nombre de domaines (registres npm/pip, GitHub). Unsplash, Pexels, Pixabay, Wikimedia Commons et équivalents sont **bloqués** : impossible d'y télécharger un fichier et d'en vérifier la licence à la source.
Les moteurs de recherche d'images disponibles ne fournissent que des aperçus, pas des fichiers réutilisables avec preuve de licence : ils ne sont donc pas utilisés.
Rien n'est copié « à l'aveugle » : une image sans licence vérifiée n'entre pas dans le dépôt.

## Images déjà présentes (reprises de Vite, fournies par le propriétaire)
| Fichier | Taille | Usage | Licence / auteur |
|---|---|---|---|
| `hero.jpg` | 1672×941, 189 Ko | Accueil, bandeau principal | **À confirmer par le propriétaire** (reprise de la version Vite) |
| `interpretation.jpg` | 792×881, 84 Ko | H-Translate / interprétation | idem |
| `partners.jpg` | 1672×612, 126 Ko | Bandeau partenaires | idem |

## Emplacements prévus (aujourd'hui : illustration de marque, aucune requête réseau)
Clé = nom de fichier `public/images/services/<clé>.jpg`. Contexte visé : **humain et local (Zambie, RD Congo)**, éviter les visuels « tech » génériques.

| Clé | Service | Sujet souhaité |
|---|---|---|
| `h_transport_bus` | H-Transport (bus) | Gare routière / minibus à Lusaka, voyageurs |
| `h_transport_colis` | H-Transport (colis) | Remise d'un colis, agent de livraison |
| `h_logement` | H-Stays | Logement familial / résidentiel local |
| `h_restaurant` | H-Food | Plat local (nshima, poulet), cuisine ou service |
| `h_tourisme` | H-Tourism | Chutes Victoria, safari, lodge |
| `h_learning` | H-Learning | Étudiants en salle ou sur ordinateur, campus local |
| `h_money` | H-Money | Paiement mobile en boutique ou au marché |
| `h_translate` | H-Translate | Deux personnes conversant (FR/EN/langues locales) |
| `h_shopping` | H-Shopping | Étal de marché, commerçant local |

## Procédure d'intégration (quand des fichiers à licence vérifiée sont disponibles)
1. Obtenir le fichier **depuis la source** et conserver la preuve (URL de la page, nom de l'auteur, texte de la licence). Licences acceptables : Unsplash License, Pexels License, Pixabay Content License, CC0, CC BY / CC BY-SA (attribution à afficher). **Refuser** : CC BY-NC, CC BY-ND, tout « droits réservés ».
2. Vérifier les droits à l'image des personnes (pas de visage identifiable sans autorisation pour un usage commercial) et l'absence de marques visibles.
3. Optimiser : largeur 1200 px, JPEG/WebP qualité ~75, ≤ 150 Ko, avec `alt` descriptif.
4. Déposer dans `public/images/services/`, ajouter la clé dans `src/port/data/photos.js`, puis ajouter une ligne ci-dessous.
5. Remplacement ultérieur prévu par les **photos officielles H-Company** : même clé, même nom de fichier.

## Registre des images intégrées
| Fichier | Source (URL) | Auteur | Licence | Date de vérification |
|---|---|---|---|---|
| `afrique/enfants-ensemble-senegal.jpg` | https://unsplash.com/photos/AdX3zAKr_jI | E. Diop (@ediop), Thiafoura, Mbour, Sénégal | Unsplash License | 2026-12-11 |
| `afrique/ecriture-guinee-equatoriale.jpg` | https://unsplash.com/photos/O5EMzfdxedg | Santi Vedrí (@santivedri), Malabo, Guinée équatoriale | Unsplash License | 2026-12-11 |
| `afrique/route-ouganda.jpg` | https://unsplash.com/photos/YwDo_HwORXs | Jeff Ackley (@ackley5), Ouganda | Unsplash License | 2026-12-11 |
| `afrique/bus-ouganda.jpg` | https://unsplash.com/photos/f4djy36hXjs | Mugabi Owen (@spenz_official), Ouganda | Unsplash License | 2026-12-11 |
| `afrique/cuisine-turkana-kenya.jpg` | https://unsplash.com/photos/9KslWJekVBQ | Regarn Hope (@regarn), Turkana, Kenya | Unsplash License | 2026-12-11 |
| `afrique/eleves-ouganda.jpg` | https://unsplash.com/photos/EEbLJlfCnSI | Felicia Montenegro (@feliciamontenegro), Wakiso, Ouganda | Unsplash License | 2026-12-11 |
| `afrique/boda-kampala-ouganda.jpg` | https://unsplash.com/photos/oZwH8m9gV7M | Random Institute (@randominstitute), Kampala, Ouganda | Unsplash License | 2026-12-11 |
| `afrique/lodge-serengeti-tanzanie.jpg` | https://unsplash.com/photos/Ti9XCg6QOn4 | Uzuri Safaris Tanzania (@uzuri_safaris_tanzania), Serengeti, Tanzanie | Unsplash License | 2026-12-11 |
| `afrique/chutes-victoria-zambie.jpg` | https://unsplash.com/photos/afGA-TbGNbA | Chris Boland (@londonweddingphotographer), Livingstone, Zambie | Unsplash License | 2026-12-11 |
| `afrique/paiement-mobile-lagos.jpg` | https://unsplash.com/photos/O8SpYxOFnK8 | Francis Odeyemi (@cutinamoment), Lagos, Nigeria | Unsplash License | 2026-12-11 |
| `afrique/marche-accra-ghana.jpg` | https://unsplash.com/photos/7jYqEcvPL7E | Langford Kwabena (@langf00rd), Accra, Ghana | Unsplash License | 2026-12-11 |
| `afrique/code-lagos-nigeria.jpg` | https://unsplash.com/photos/IgUR1iX0mqM | X (@disruptxn), Lagos, Nigeria | Unsplash License | 2026-12-11 |
| `afrique/classe-port-harcourt-nigeria.jpg` | https://unsplash.com/photos/VC6MGt9ZoBA | Emmanuel Ikwuegbu (@emmages), Port Harcourt, Nigeria | Unsplash License | 2026-12-11 |
| `afrique/etudiant-ordinateur.jpg` | https://unsplash.com/photos/DeqswsZEO3Y | Seth Ebenezer Tetteh (@setmultimedia), lieu non précisé (tag « africa ») | Unsplash License | 2026-12-11 |
| `afrique/diplomes.jpg` | https://unsplash.com/photos/zOt6a59k2BE | Nqobile Vundla (@nqoe), lieu non précisé | Unsplash License | 2026-12-11 |
| `afrique/etudiante-campus.jpg` | https://unsplash.com/photos/dPQBwZ6d-NU | Oluwaseyi Akinlolu (@seyilostboy), lieu non précisé | Unsplash License | 2026-12-11 |
| `afrique/riz-jollof-brochettes.jpg` | https://unsplash.com/photos/a-bowl-of-food-woC24wGXsQ8 | Keesha's Kitchen (@keeshasskitchen), lieu non précisé (cuisine ouest-africaine) | Unsplash License | 2026-12-22 |
| `afrique/tissus-wax-ghana.jpg` | https://unsplash.com/photos/colorful-african-fabrics-displayed-for-sale-toQSUFO1hSA | WyteShot (@wyteshot), Ghana | Unsplash License | 2026-12-22 |
| `afrique/reunion-professionnelles.jpg` | https://unsplash.com/photos/photography-of-three-women-sits-beside-table-inside-room-during-daytime-UcZcsHSp8o4 | Christina @ wocintechchat.com (@wocintechchat), lieu non précisé (probablement hors d'Afrique) | Unsplash License | 2026-12-22 |

Ces 19 photos (Unsplash, non Unsplash+) sont utilisées par `src/components/afrique-photos.js` (/infos, /h/*, /partenaires/*, /formations/*). Point 2 à valider par le propriétaire : la licence Unsplash couvre la photo, pas une autorisation des personnes visibles (enfants identifiables) pour un usage publicitaire.
