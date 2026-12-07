// Identités de service (M3). `ready: false` = interface visuelle seulement, jamais présentée comme fonctionnelle.
export const SERVICES = {
  brand:     { key: "brand",     label: "H-Company",  tone: "brand",     icon: "Home",        tagline: "Une seule plateforme pour vos services du quotidien.", href: "/app", ready: true },
  money:     { key: "money",     label: "H-Money",    tone: "money",     icon: "Wallet",      tagline: "Payer, recevoir et suivre votre argent.",             href: "/money", ready: false },
  food:      { key: "food",      label: "H-Food",     tone: "food",      icon: "UtensilsCrossed", tagline: "Restaurants et vendeurs près de chez vous.",      href: "/restaurant", ready: false },
  learning:  { key: "learning",  label: "H-Learning", tone: "learning",  icon: "GraduationCap", tagline: "Apprenez à votre rythme, avec des formateurs locaux.", href: "/formations", ready: false },
  shopping:  { key: "shopping",  label: "H-Shopping", tone: "shopping",  icon: "ShoppingBag", tagline: "Boutiques et vendeurs vérifiés.",                    href: "/shopping", ready: false },
  transport: { key: "transport", label: "H-Transport",tone: "transport", icon: "Bus",         tagline: "Billets de bus et envoi de colis.",                  href: "/transport", ready: false },
  tourism:   { key: "tourism",   label: "H-Tourisme", tone: "tourism",   icon: "Compass",     tagline: "Excursions et expériences locales.",                 href: "/tourisme", ready: false },
  stays:     { key: "stays",     label: "H-Stays",    tone: "stays",     icon: "BedDouble",   tagline: "Logements et séjours chez des hôtes.",               href: "/logement", ready: false },
};
// Module de la route Vite → service
export const MODULE_SERVICE = {
  money: "money", restaurant: "food", formations: "learning", shopping: "shopping", transport: "transport",
  tourisme: "tourism", logement: "stays", paiement: "brand",
};
export const serviceOf = (module) => SERVICES[MODULE_SERVICE[module] ?? "brand"];
