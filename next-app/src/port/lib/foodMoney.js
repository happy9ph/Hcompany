import { useLanguage } from "../context/LanguageContext.jsx";

const SYMBOL = { ZMW: "K", USD: "$" };

/**
 * Montant H-Food EXACT, dans la devise du vendeur donnée par le serveur : « K 56,07 », « $ 6,96 ».
 * Jamais converti dans la devise d'affichage du site : c'est ce que le client paiera.
 */
export function foodMoney(amount, currency = "ZMW", lang = "fr") {
  const n = Number(amount) || 0;
  const digits = Number.isInteger(n) ? 0 : 2;
  const nf = new Intl.NumberFormat(lang === "en" ? "en-GB" : "fr-FR", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  return `${SYMBOL[currency] || currency} ${nf.format(n)}`;
}

/** money(montant) pour une devise fixée. */
export function useFoodMoney(currency) {
  const { lang } = useLanguage();
  return (n) => foodMoney(n, currency || "ZMW", lang);
}
