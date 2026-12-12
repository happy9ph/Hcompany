// Accueil /app (design Rafiki, décembre 2026) : les services, leur ordre et leur état.
// Source : handoff « RAPPORT_DESIGN_ACCUEIL_RAFIKI_POUR_HCOMPANY » (§ 3 et § 4), textes FR exacts de l'app Rafiki.
// Règle : un service n'est « disponible » que si une vraie page le sert sur le site. Sinon « soon » (non cliquable).
// Visuels : planche Hcompany détourée (PNG transparent), copiée depuis happy9ph/rafiki assets/illustrations (ff37802).

export const SERVICES = {
  food: { name: "H-Food", fr: "Restaurants et commandes", en: "Restaurants and orders", img: "food", w: 492, h: 287, to: "/restaurant", status: "available" },
  shopping: { name: "H-Shopping", fr: "Boutiques en ligne", en: "Online stores", img: "shopping", w: 461, h: 341, to: "/shopping", status: "available" },
  colis: { name: "H-Colis", fr: "Envois de colis", en: "Parcel delivery", img: "colis", w: 362, h: 249, to: "/app/colis", status: "available" },
  money: { name: "H-Money", fr: "Transferts Zambie – RDC", en: "Zambia – DRC transfers", img: "money", w: 462, h: 329, to: "/app/money", status: "available" },
  learning: { name: "H-Learning", fr: "Formations Hcompany", en: "Hcompany courses", img: "learning", w: 481, h: 329, to: "/formations", status: "available" },
  transport: { name: "H-Transport", fr: "Voyages en bus", en: "Bus travel", img: "transport", w: 482, h: 292, to: null, status: "soon" },
  lodging: { name: "H-Lodging", fr: "Logements et séjours", en: "Stays and lodging", img: "lodging", w: 487, h: 326, to: null, status: "soon" },
  services: { name: "H-Services", fr: "Tourisme, traduction, techniciens…", en: "Tourism, translation, technicians…", img: "services", w: 489, h: 313, to: null, status: "soon" },
};

/** Grille de l'accueil : H-Food domine, Shopping et Colis moyens, Money et Transport compacts, puis « Tous les services ». */
export const HOME_GRID = [
  { key: "food", size: "big" },
  { key: "shopping", size: "medium" },
  { key: "colis", size: "medium" },
  { key: "money", size: "compact" },
  { key: "transport", size: "compact" },
];

/** Ordre de la feuille « Tous les services » (identique à l'app). */
export const ALL_ORDER = ["money", "food", "colis", "shopping", "learning", "transport", "lodging", "services"];

export const COPY = {
  fr: {
    hello: "Bonjour", sub: "Que fait-on aujourd'hui ?", services: "Services", all: "Tous les services", soon: "Bientôt", soonLong: "Bientôt disponible",
    close: "Fermer", featured: "À la une", sponsored: "Sponsorisé", hungry: "Une petite faim ?", hungrySub: "Les restaurants du moment, près de chez vous",
    slide: (i, n) => `Annonce ${i} sur ${n}`, seeShop: "Voir la boutique",
  },
  en: {
    hello: "Hello", sub: "What shall we do today?", services: "Services", all: "All services", soon: "Soon", soonLong: "Coming soon",
    close: "Close", featured: "Featured", sponsored: "Sponsored", hungry: "Feeling hungry?", hungrySub: "Restaurants of the moment, near you",
    slide: (i, n) => `Ad ${i} of ${n}`, seeShop: "Visit the store",
  },
};
