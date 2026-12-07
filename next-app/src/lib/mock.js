// DONNÉES FICTIVES (Phase 1 M3) — aucune ne provient du backend. Toute page qui les affiche porte la mention
// « Données fictives ». À supprimer quand les services réels seront branchés (phases 2 à 4).
const mk = (icon, rows) => rows.map(([id, title, sub, meta, price, rating, tag]) => ({ id, icon, title, sub, meta, price, rating, tag }));

export const DATA = {
  courses: mk("GraduationCap", [
    ["c1", "Introduction à la comptabilité", "Formateur : équipe H-Learning", "12 leçons · 4 h", "150 ZMW", 4.6, "Débutant"],
    ["c2", "Marketing digital pour petits commerces", "Formateur : équipe H-Learning", "18 leçons · 6 h", "220 ZMW", 4.8, "Intermédiaire"],
    ["c3", "Anglais professionnel", "Formateur : équipe H-Learning", "24 leçons · 8 h", "180 ZMW", 4.4, "Tous niveaux"],
    ["c4", "Développement web : les bases", "Formateur : équipe H-Learning", "30 leçons · 10 h", "300 ZMW", 4.7, "Débutant"],
  ]),
  plans: mk("Layers", [
    ["p1", "Bouquet Découverte", "3 formations au choix", "1 mois", "99 ZMW", null, "Populaire"],
    ["p2", "Bouquet Progression", "10 formations + certificats", "3 mois", "249 ZMW", null, "Recommandé"],
    ["p3", "Bouquet Équipe", "Accès pour 5 personnes", "6 mois", "699 ZMW", null, "Équipe"],
  ]),
  products: mk("Package", [
    ["a1", "Sac en tissu artisanal", "Boutique Exemple", "En stock", "120 ZMW", 4.5, "Nouveau"],
    ["a2", "Écouteurs sans fil", "Boutique Exemple", "En stock", "260 ZMW", 4.2, null],
    ["a3", "Huile de karité 250 ml", "Boutique Exemple", "Plus que 3", "45 ZMW", 4.8, "Local"],
    ["a4", "Chaussures de marche", "Boutique Exemple", "En stock", "390 ZMW", 4.3, null],
    ["a5", "Lampe solaire", "Boutique Exemple", "En stock", "180 ZMW", 4.6, "Écologique"],
    ["a6", "Cahier relié main", "Boutique Exemple", "Rupture", "35 ZMW", 4.9, null],
  ]),
  shops: mk("Store", [
    ["s1", "Boutique Exemple", "Mode et accessoires", "Lusaka", null, 4.6, "Vérifiée"],
    ["s2", "Maison Démo", "Maison et décoration", "Kitwe", null, 4.4, "Vérifiée"],
    ["s3", "Électro Test", "Électronique", "Ndola", null, 4.1, null],
  ]),
  restaurants: mk("UtensilsCrossed", [
    ["r1", "Restaurant Exemple", "Cuisine locale · $$", "25–35 min", "Livraison 15 ZMW", 4.6, "Ouvert"],
    ["r2", "Grill Démo", "Grillades · $$", "30–40 min", "Livraison 20 ZMW", 4.3, "Ouvert"],
    ["r3", "Café Test", "Café et pâtisserie · $", "15–25 min", "Livraison 10 ZMW", 4.7, "Ferme à 18 h"],
    ["r4", "Pizzeria Exemple", "Pizza · $$", "35–45 min", "Livraison 20 ZMW", 4.2, "Fermé"],
  ]),
  dishes: mk("Soup", [
    ["d1", "Poulet grillé et nshima", "Restaurant Exemple", "Plat principal", "85 ZMW", 4.7, "Populaire"],
    ["d2", "Poisson braisé", "Grill Démo", "Plat principal", "110 ZMW", 4.5, null],
    ["d3", "Salade fraîcheur", "Café Test", "Entrée", "55 ZMW", 4.3, "Végétarien"],
    ["d4", "Gâteau au chocolat", "Café Test", "Dessert", "40 ZMW", 4.8, null],
  ]),
  trips: mk("Bus", [
    ["t1", "Lusaka → Livingstone", "Compagnie Exemple", "06:00 → 13:30", "280 ZMW", 4.4, "12 places"],
    ["t2", "Lusaka → Ndola", "Compagnie Démo", "07:30 → 12:00", "190 ZMW", 4.2, "4 places"],
    ["t3", "Lusaka → Kitwe", "Compagnie Exemple", "09:00 → 14:30", "210 ZMW", 4.5, "Complet"],
  ]),
  tours: mk("Compass", [
    ["x1", "Excursion aux chutes", "Guide Exemple", "1 jour · petit groupe", "650 ZMW", 4.9, "Coup de cœur"],
    ["x2", "Safari en bateau", "Guide Démo", "3 h", "420 ZMW", 4.6, null],
    ["x3", "Visite culturelle du marché", "Guide Exemple", "2 h", "120 ZMW", 4.7, "Local"],
  ]),
  stays: mk("BedDouble", [
    ["h1", "Appartement lumineux au centre", "Hôte Exemple · Lusaka", "2 voyageurs · 1 chambre", "450 ZMW / nuit", 4.7, "Hôte vérifié"],
    ["h2", "Maison avec jardin", "Hôte Démo · Kitwe", "6 voyageurs · 3 chambres", "900 ZMW / nuit", 4.5, null],
    ["h3", "Studio près de l'université", "Hôte Exemple · Lusaka", "2 voyageurs · 1 chambre", "300 ZMW / nuit", 4.3, "Économique"],
  ]),
  orders: mk("Receipt", [
    ["EX-1042", "Commande EX-1042", "2 articles · 15 nov.", "Livrée", "165 ZMW", null, "success"],
    ["EX-1051", "Commande EX-1051", "1 article · 22 nov.", "En préparation", "120 ZMW", null, "warning"],
    ["EX-1060", "Commande EX-1060", "3 articles · 28 nov.", "Annulée", "340 ZMW", null, "danger"],
  ]),
  partners: mk("Handshake", [
    ["u-study", "U-Study", "Soutien scolaire et universitaire", "Partenaire H-Learning", null, 4.6, "Éducation"],
    ["agence-demo", "Agence Exemple", "Agence de voyage", "Partenaire H-Transport", null, 4.3, "Transport"],
    ["resto-demo", "Restaurant Exemple", "Restauration", "Partenaire H-Food", null, 4.6, "Restauration"],
  ]),
  tx: [
    { d: "02 déc.", l: "Facture électricité", a: "− 320,00 ZMW", s: "Payée" },
    { d: "30 nov.", l: "Dépôt reçu", a: "+ 1 000,00 ZMW", s: "Reçu" },
    { d: "27 nov.", l: "Billet de bus", a: "− 280,00 ZMW", s: "Payée" },
  ],
};
export const TONE = { success: "success", warning: "warning", danger: "danger" };
