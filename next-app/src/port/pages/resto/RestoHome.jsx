"use client";
import { locate, km } from "../../lib/locate.js";
import { useMemo, useState } from "react";
import { Link, useNavigate } from "@/port/router.jsx";
import { ArrowRight, Crosshair, MapPin, Store, UtensilsCrossed, Box, Zap } from "lucide-react";
import { CtaBand, Perks, PhotoHero, glassBtn, lightBtn } from "@/components/site/SiteKit.jsx";
import RestoLayout, { EmptyState, ErrorState, RestoCard, Spinner, useRestoUi } from "../../components/restaurant/Shared.jsx";
import SearchForm from "../../components/restaurant/SearchForm.jsx";
import { useLoad } from "../../data/shop.js";
import { api } from "../../lib/api.js";
import { CITY_COORDS, coordOf } from "../../lib/cities.js";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { useToast } from "../../context/ToastContext.jsx";
import { usePageMeta } from "../../components/ui/HeadManager.jsx";

const copy = {
  fr: { title: "Les meilleures tables, réservées en 3D.", sub: "Restaurants, cafés et bonnes adresses de RD Congo et de Zambie.", dishes: "Voir les plats", loc: "Ma position", locating: "Localisation…", far: "Aucun vendeur près de vous pour le moment : choisissez une ville.", timeout: "Position trop longue à obtenir : réessayez ou choisissez une ville.", unavailable: "Position indisponible : choisissez une ville.", unsupported: "Votre appareil ne permet pas la localisation : choisissez une ville.", insecure: "La localisation exige une connexion sécurisée (HTTPS).",
        top: "Top restaurants dans H-Company", topSub: "Confismila et tous les restaurants qui rejoignent le réseau.", anything: "Tout pour un bon repas", a1: ["Les meilleures adresses de votre ville", "Cuisine locale, grillades, cafés : choisissez parmi les restaurants du réseau, avec photos, menu et avis."], a2: ["Réservation immédiate", "Choisissez votre table, confirmez, et recevez un rappel. Sans appel ni attente."], a3: ["Salle en 3D & commande à l'avance", "Promenez-vous dans la salle, touchez la table qui vous plaît et passez votre commande avant d'arriver."],
        countries: "Pays où nous sommes présents", soon: "Bientôt", empty: "Aucun restaurant n'est encore en ligne.", emptyHint: "Les premiers restaurants arrivent.", denied: "Position indisponible : choisissez votre ville.", none: "Aucune ville proche avec des restaurants pour l'instant." },
  en: { title: "The best tables, booked in 3D.", sub: "Restaurants, cafés and great spots in DR Congo and Zambia.", dishes: "See the dishes", loc: "Use current location", locating: "Locating…", far: "No seller near you yet: pick a city.", timeout: "Getting your position took too long: retry or pick a city.", unavailable: "Position unavailable: pick a city.", unsupported: "Your device cannot locate you: pick a city.", insecure: "Location requires a secure (HTTPS) connection.",
        top: "Top restaurants on H-Company", topSub: "Confismila and every restaurant joining the network.", anything: "Everything for a great meal", a1: ["Your city's best places", "Local food, grills, cafés: pick from the network's restaurants, with photos, menu and reviews."], a2: ["Instant booking", "Pick your table, confirm, get a reminder. No phone calls, no waiting."], a3: ["3D room & pre-order", "Walk around the room, tap the table you like and order before you arrive."],
        countries: "Countries where we operate", soon: "Coming soon", empty: "No restaurant is live yet.", emptyHint: "The first restaurants are on their way.", denied: "Location unavailable: pick your city.", none: "No nearby city with restaurants yet." },
};
const COUNTRIES = [["RD Congo", "DR Congo"], ["Zambie", "Zambia"]];
const SOON = [["Namibie", "Namibia"], ["Tanzanie", "Tanzania"], ["Afrique du Sud", "South Africa"]];

function nearest(lat, lng, names) {
  let best = null, bd = Infinity;
  names.forEach((n) => { const c = coordOf(n); if (!c) return; const d = km([lat, lng], c); if (d < bd) { bd = d; best = n; } });
  return best ? { name: best, km: bd } : null;
}

export default function RestoHome() {
  const ui = useRestoUi();
  const { lang } = useLanguage();
  const c = copy[lang === "en" ? "en" : "fr"];
  const navigate = useNavigate();
  const toast = useToast();
  usePageMeta({ title: "H-Food", description: c.sub });
  const { data, error, loading, reload } = useLoad(() => api.resto.home(), []);
  const cityNames = useMemo(() => (data?.cities || []).map((x) => x.city), [data]);
  const [locating, setLocating] = useState(false);
  const goNear = async () => {
    if (locating) return;
    setLocating(true);
    try {
      const me = await locate({ timeout: 10000 });
      const pool = cityNames.length ? cityNames : Object.keys(CITY_COORDS);
      const n = nearest(me.lat, me.lng, pool);
      if (!n || n.km > 120) { toast?.error?.(c.far); return; }  // trop loin de toute ville desservie : on le dit au lieu d'envoyer ailleurs
      navigate(`/restaurant/recherche?city=${encodeURIComponent(n.name)}`);
    } catch (e) {
      toast?.error?.(c[e?.code] || c.denied);
    } finally { setLocating(false); }
  };
  const top = useMemo(() => [...(data?.featured || [])].sort((a, b) => (/confismila/i.test(b.name) ? 1 : 0) - (/confismila/i.test(a.name) ? 1 : 0)).slice(0, 8), [data]);

  return (
    <RestoLayout>
      <PhotoHero photo="food" kicker="H-Food" Icon={UtensilsCrossed} title={c.title} lead={c.sub} dock={<SearchForm cities={data?.cities || []} />}>
        <Link to="/restaurant/plats" className={lightBtn}>{c.dishes}<ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
        <button type="button" onClick={goNear} disabled={locating} className={glassBtn}><Crosshair size={16} aria-hidden="true" className={locating ? "animate-pulse" : ""} />{locating ? c.locating : c.loc}</button>
      </PhotoHero>

      {data?.cuisines?.length > 0 && (
        <div className="mb-12 flex flex-wrap gap-2.5">{data.cuisines.map((x) => <Link key={x.key} to={`/restaurant/recherche?cuisine=${x.key}`} className="rounded-full bg-surface px-4 py-2.5 text-sm font-medium text-ink ring-1 ring-line transition-colors hover:ring-coffee-light">{ui.cuisines[x.key] || x.key} <span className="text-ink-faint">· {x.count}</span></Link>)}</div>
      )}

      <section className="mb-16">
        <h2 className="font-display text-3xl tracking-[-0.015em] text-ink sm:text-4xl">{c.top}</h2>
        <p className="mb-7 mt-2 text-ink-soft">{c.topSub}</p>
        {loading && !data ? <Spinner label={ui.common.loading} /> : error && !data ? <ErrorState onRetry={reload} /> : top.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{top.map((r, i) => <RestoCard key={r.id} r={r} index={i} />)}</div>
        ) : <EmptyState icon={UtensilsCrossed} title={c.empty} hint={c.emptyHint} />}
      </section>

      <section className="mb-16">
        <h2 className="mb-7 font-display text-3xl tracking-[-0.015em] text-ink sm:text-4xl">{c.anything}</h2>
        <Perks items={[c.a1, c.a2, c.a3].map(([t, d]) => ({ t, d }))} icons={[Store, Zap, Box]} />
      </section>

      <section className="mb-16 flex flex-col gap-5 rounded-[2rem] bg-latte-soft p-7 sm:p-10 lg:flex-row lg:items-center lg:justify-between">
        <h2 className="font-display text-2xl tracking-[-0.015em] text-ink sm:text-3xl">{c.countries}</h2>
        <ul className="flex flex-wrap gap-2.5 text-sm">
          {COUNTRIES.map(([fr, en]) => <li key={fr} className="inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 font-medium text-cream"><MapPin size={14} aria-hidden="true" />{lang === "en" ? en : fr}</li>)}
          {SOON.map(([fr, en]) => <li key={fr} className="rounded-full px-4 py-2.5 text-ink-soft ring-1 ring-line">{lang === "en" ? en : fr} · {c.soon}</li>)}
        </ul>
      </section>

      <CtaBand photo="kitchen" title={ui.home.proTitle} text={ui.home.proLead} to="/restaurant/pro" cta={ui.home.proCta} />
    </RestoLayout>
  );
}
