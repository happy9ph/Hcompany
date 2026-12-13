// Accueil /app (design Rafiki, décembre 2026) : les services, leur ordre et leur état.
// Source : handoff « RAPPORT_DESIGN_ACCUEIL_RAFIKI_POUR_HCOMPANY » (§ 3 et § 4), textes FR exacts de l'app Rafiki.
// Règle : un service n'est « disponible » que si une vraie page le sert sur le site. Sinon « soon » (non cliquable).
// Visuels : planche Hcompany détourée (PNG transparent), copiée depuis happy9ph/rafiki assets/illustrations (ff37802).

export const SERVICES = {
  food: { glow: "242, 140, 40", name: "H-Food", fr: "Restaurants et commandes", en: "Restaurants and orders", img: "food", w: 492, h: 287, to: "/restaurant", status: "available" },
  shopping: { glow: "242, 107, 29", name: "H-Shopping", fr: "Boutiques en ligne", en: "Online stores", img: "shopping", w: 461, h: 341, to: "/shopping", status: "available" },
  colis: { glow: "37, 99, 235", name: "H-Colis", fr: "Envois de colis", en: "Parcel delivery", img: "colis", w: 362, h: 249, to: "/app/colis", status: "available" },
  money: { glow: "22, 163, 74", name: "H-Money", fr: "Transferts Zambie – RDC", en: "Zambia – DRC transfers", img: "money", w: 462, h: 329, to: "/app/money", status: "available" },
  learning: { glow: "124, 58, 237", name: "H-Learning", fr: "Formations Hcompany", en: "Hcompany courses", img: "learning", w: 481, h: 329, to: "/formations", status: "available" },
  transport: { glow: "100, 116, 139", name: "H-Transport", fr: "Voyages en bus", en: "Bus travel", img: "transport", w: 482, h: 292, to: null, status: "soon" },
  lodging: { glow: "180, 120, 70", name: "H-Lodging", fr: "Logements et séjours", en: "Stays and lodging", img: "lodging", w: 487, h: 326, to: null, status: "soon" },
  services: { glow: "100, 116, 139", name: "H-Services", fr: "Tourisme, traduction, techniciens…", en: "Tourism, translation, technicians…", img: "services", w: 489, h: 313, to: null, status: "soon" },
};

/** Section Services : d'abord les services disponibles (H-Food en tête), puis ceux à venir. L'état vient de SERVICES. */
export const ORDER = ["food", "shopping", "colis", "money", "learning", "transport", "lodging", "services"];
export const AVAILABLE = ORDER.filter((k) => SERVICES[k].status === "available");
export const UPCOMING = ORDER.filter((k) => SERVICES[k].status !== "available");

/** Raccourcis : vraies pages du site, aucune donnée. */
export const SHORTCUTS = [
  { key: "colis", to: "/app/colis", icon: "Package", fr: "Envoyer un colis", en: "Send a parcel" },
  { key: "track", to: "/transport/mes-colis", icon: "MapPin", fr: "Suivre mes colis", en: "Track my parcels" },
  { key: "meal", to: "/restaurant/plats", icon: "UtensilsCrossed", fr: "Commander un repas", en: "Order a meal" },
  { key: "shop", to: "/shopping/produits", icon: "ShoppingBag", fr: "Parcourir les boutiques", en: "Browse stores" },
  { key: "invoice", to: "/app/factures", icon: "FileText", fr: "Mes factures", en: "My invoices" },
  { key: "learn", to: "/formations", icon: "GraduationCap", fr: "Se former", en: "Learn a skill" },
];

/** « À découvrir » : deux services réels mis en avant, photos libres prises en Afrique (components/afrique-photos.js). */
export const DISCOVER = [
  { key: "learning", photo: "classroom", to: "/formations",
    fr: { kicker: "H-Learning", title: "Apprenez un métier, à votre rythme", text: "Les formations Hcompany se suivent ici, sur le web.", cta: "Voir les formations" },
    en: { kicker: "H-Learning", title: "Learn a trade, at your own pace", text: "Hcompany courses are taken right here, on the web.", cta: "See the courses" } },
  { key: "colis", photo: "parcel", to: "/app/colis",
    fr: { kicker: "H-Colis", title: "Vos colis, de porte à porte", text: "Préparez un envoi et suivez-le depuis votre espace.", cta: "Envoyer un colis" },
    en: { kicker: "H-Colis", title: "Your parcels, door to door", text: "Prepare a shipment and follow it from your space.", cta: "Send a parcel" } },
];

export const COPY = {
  fr: {
    hello: "Bonjour", evening: "Bonsoir", sub: "Que fait-on aujourd'hui ?", shortcuts: "Raccourcis", discover: "À découvrir", open: "Ouvrir", services: "Services", soonTitle: "Bientôt disponibles", available: (n) => `${n} disponibles`, upcoming: (n) => `${n} bientôt`, soon: "Bientôt", soonLong: "Bientôt disponible",
    close: "Fermer", featured: "À la une", sponsored: "Sponsorisé", hungry: "Une petite faim ?", hungrySub: "Les restaurants du moment, près de chez vous",
    slide: (i, n) => `Annonce ${i} sur ${n}`, seeShop: "Voir la boutique",
  },
  en: {
    hello: "Hello", evening: "Good evening", sub: "What shall we do today?", shortcuts: "Shortcuts", discover: "Discover", open: "Open", services: "Services", soonTitle: "Coming soon", available: (n) => `${n} available`, upcoming: (n) => `${n} coming soon`, soon: "Soon", soonLong: "Coming soon",
    close: "Close", featured: "Featured", sponsored: "Sponsored", hungry: "Feeling hungry?", hungrySub: "Restaurants of the moment, near you",
    slide: (i, n) => `Ad ${i} of ${n}`, seeShop: "Visit the store",
  },
};
