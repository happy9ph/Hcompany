// Textes d'interface des pages partenaires (refonte v4). Le contenu de chaque partenaire vient des traductions
// existantes (companies.*, partners.*, faq.partner.*) : rien n'est inventé ici.
import { H_COPY } from "../h-services/copy.js";

export const PARTNER_COPY = {
  fr: {
    home: "Accueil",
    partners: "Partenaires",
    allPartners: "Tous les partenaires",
    nav: { about: "À propos", services: "Services", faq: "Questions" },
    menu: "Sommaire",
    close: "Fermer",
    join: "Devenir partenaire",
    aboutKicker: "Le partenaire",
    servicesKicker: "Sur H-Company",
    servicesTitle: (name) => `Les services avec ${name}.`,
    courses: H_COPY.fr,
    illus: H_COPY.fr.illus,
  },
  en: {
    home: "Home",
    partners: "Partners",
    allPartners: "All partners",
    nav: { about: "About", services: "Services", faq: "Questions" },
    menu: "Contents",
    close: "Close",
    join: "Become a partner",
    aboutKicker: "The partner",
    servicesKicker: "On H-Company",
    servicesTitle: (name) => `Services with ${name}.`,
    courses: H_COPY.en,
    illus: H_COPY.en.illus,
  },
};
