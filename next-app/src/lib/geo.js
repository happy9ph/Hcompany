// Pays où se trouve le visiteur. Source principale : l'adresse IP, lue par l'hébergeur (/api/geo).
// Secours seulement si elle est indisponible : le fuseau horaire de l'appareil.
import { isCountry } from "./countries.js";

const TZ = {
  "Africa/Lusaka": "ZM", "Africa/Lubumbashi": "CD", "Africa/Kinshasa": "CD", "Africa/Brazzaville": "CG", "Africa/Johannesburg": "ZA", "Africa/Harare": "ZW",
  "Africa/Dar_es_Salaam": "TZ", "Africa/Nairobi": "KE", "Africa/Kampala": "UG", "Africa/Kigali": "RW", "Africa/Bujumbura": "BI", "Africa/Blantyre": "MW",
  "Africa/Maputo": "MZ", "Africa/Gaborone": "BW", "Africa/Windhoek": "NA", "Africa/Luanda": "AO", "Africa/Lagos": "NG", "Africa/Accra": "GH",
  "Africa/Abidjan": "CI", "Africa/Dakar": "SN", "Africa/Douala": "CM", "Africa/Libreville": "GA", "Africa/Addis_Ababa": "ET", "Africa/Cairo": "EG",
  "Africa/Casablanca": "MA", "Africa/Algiers": "DZ", "Africa/Tunis": "TN",
  "Europe/Paris": "FR", "Europe/Brussels": "BE", "Europe/London": "GB", "America/New_York": "US",
};
export function timeZoneCountry() {
  try { return TZ[Intl.DateTimeFormat().resolvedOptions().timeZone] || null; } catch { return null; }
}

let pending = null; // une seule requête par chargement, même si plusieurs mises en page se succèdent
export function ipCountry() {
  pending ??= (async () => {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 10000);
    try {
      const r = await fetch("/api/geo", { signal: ctl.signal, cache: "no-store" });
      const code = r.ok ? (await r.json())?.country : null;
      return isCountry(code) ? code : null;
    } catch { return null; } finally { clearTimeout(timer); }
  })().then((code) => { if (!code) pending = null; return code; });
  return pending;
}
