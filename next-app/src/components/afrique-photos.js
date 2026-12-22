// Photos libres de droits (licence Unsplash : usage commercial autorisé, sans attribution obligatoire), prises en
// Afrique sauf food, meeting, laptop (lieu non précisé par leur auteur). Fichiers optimisés dans public/images/afrique ; crédits dans public/images/PHOTOS.md.
// Clés historiques : tincan = échanger, ground = apprendre, hands = avancer ensemble, bus, kitchen, phone = étudier.
export const PHOTOS = {
  tincan: { src: "/images/afrique/enfants-ensemble-senegal.jpg", w: 1200, h: 900, pos: "50% 45%" },
  ground: { src: "/images/afrique/ecriture-guinee-equatoriale.jpg", w: 1200, h: 801, pos: "50% 40%" },
  hands: { src: "/images/afrique/route-ouganda.jpg", w: 1200, h: 675, pos: "50% 55%" },
  bus: { src: "/images/afrique/bus-ouganda.jpg", w: 900, h: 1347, pos: "50% 38%" },
  kitchen: { src: "/images/afrique/cuisine-turkana-kenya.jpg", w: 1200, h: 801, pos: "50% 50%" },
  phone: { src: "/images/afrique/eleves-ouganda.jpg", w: 1200, h: 913, pos: "50% 45%" },
  parcel: { src: "/images/afrique/boda-kampala-ouganda.jpg", w: 1200, h: 800, pos: "40% 55%" },
  stay: { src: "/images/afrique/lodge-serengeti-tanzanie.jpg", w: 1200, h: 955, pos: "50% 60%" },
  falls: { src: "/images/afrique/chutes-victoria-zambie.jpg", w: 1200, h: 900, pos: "50% 55%" },
  money: { src: "/images/afrique/paiement-mobile-lagos.jpg", w: 1200, h: 900, pos: "50% 40%" },
  market: { src: "/images/afrique/marche-accra-ghana.jpg", w: 1200, h: 900, pos: "70% 50%" },
  // Accueils des services et interprétation (refonte générale de décembre 2026).
  food: { src: "/images/afrique/riz-jollof-brochettes.jpg", w: 1400, h: 934, pos: "50% 60%" },
  fabric: { src: "/images/afrique/tissus-wax-ghana.jpg", w: 1200, h: 801, pos: "50% 60%" },
  meeting: { src: "/images/afrique/reunion-professionnelles.jpg", w: 1400, h: 935, pos: "60% 45%" },
  // H-Learning et U-Study (refonte de décembre 2026).
  code: { src: "/images/afrique/code-lagos-nigeria.jpg", w: 1200, h: 799, pos: "55% 45%" },
  classroom: { src: "/images/afrique/classe-port-harcourt-nigeria.jpg", w: 1200, h: 801, pos: "40% 40%" },
  laptop: { src: "/images/afrique/etudiant-ordinateur.jpg", w: 900, h: 1125, pos: "50% 30%" },
  graduates: { src: "/images/afrique/diplomes.jpg", w: 800, h: 1200, pos: "50% 25%" },
  campus: { src: "/images/afrique/etudiante-campus.jpg", w: 800, h: 1200, pos: "50% 30%" },
};

// Photo associée à chaque service /h (fond du hero et visuel de l'aperçu).
export const SERVICE_PHOTO = {
  h_transport_bus: "bus",
  h_transport_colis: "parcel",
  h_logement: "stay",
  h_restaurant: "kitchen",
  h_tourisme: "falls",
  h_learning: "ground",
  h_money: "money",
  h_translate: "tincan",
  h_shopping: "market",
};
