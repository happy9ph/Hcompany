// Pays et territoires habités (ISO 3166-1, plus le Kosovo) : noms via Intl.DisplayNames, devise d'affichage parmi celles que le site sait convertir.
// Les noms dépendent de la version ICU (Node ≠ navigateur) : ne les afficher qu'après le montage, jamais dans le HTML serveur.
const CODES = ("AD AE AF AG AI AL AM AO AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ "
  + "DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GT GU GW GY HK HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP "
  + "KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ "
  + "OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TG TH TJ TK TL TM TN TO TR TT TV TW TZ "
  + "UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS XK YE YT ZA ZM ZW").split(" ");
const KNOWN = new Set(CODES);
export const isCountry = (code) => KNOWN.has(code);

// Appellations du site, plus claires que celles d'Intl (« Congo-Kinshasa »).
const NAMES = {
  fr: { CD: "RD Congo", CG: "Congo-Brazzaville" },
  en: { CD: "DR Congo", CG: "Congo (Brazzaville)" },
};
const display = {};
export function countryName(code, lang = "fr") {
  if (!isCountry(code)) return "";
  const l = lang === "en" ? "en" : "fr";
  if (NAMES[l][code]) return NAMES[l][code];
  try {
    display[l] ??= new Intl.DisplayNames([l], { type: "region" });
    return display[l].of(code) || code;
  } catch { return code; }
}

const lists = {};
/** Tous les pays, triés par nom dans la langue demandée. */
export function countryList(lang = "fr") {
  const l = lang === "en" ? "en" : "fr";
  lists[l] ??= CODES.map((code) => ({ code, name: countryName(code, l) })).sort((a, b) => a.name.localeCompare(b.name, l));
  return lists[l];
}

const EURO = new Set("AD AT AX BE BG BL CY DE EE ES FI FR GF GP GR HR IE IT LT LU LV MC ME MF MQ MT NL PM PT RE SI SK SM VA XK YT".split(" "));
const OTHER = { ZM: "ZMW", ZA: "ZAR", LS: "ZAR", NA: "ZAR", SZ: "ZAR", GB: "GBP", GG: "GBP", IM: "GBP", JE: "GBP" };
export const countryCurrency = (code) => OTHER[code] || (EURO.has(code) ? "EUR" : "USD");
