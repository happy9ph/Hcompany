// Slugs /h/:slug servis par la refonte de décembre 2026 (périmètre validé par le propriétaire le 7 décembre 2026) :
// /h/transport-bus et son alias /h/bus, /h/logement, /h/learning, /h/translate. Tous les autres slugs gardent la page du port.
export const REDESIGNED_H_SLUGS = ["transport-bus", "bus", "logement", "learning", "translate"];
export const isRedesignedHSlug = (slug) => REDESIGNED_H_SLUGS.includes(slug);
