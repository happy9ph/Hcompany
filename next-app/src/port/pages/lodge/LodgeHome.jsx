"use client";
import { Link } from "@/port/router.jsx";
import { ArrowRight, BadgeCheck, Banknote, Building2, CalendarCheck, Home, Hotel, ShieldCheck, Tent, BedDouble, Castle, Key, DoorOpen, Footprints } from "lucide-react";
import { CtaBand, Perks, PhotoHero } from "@/components/site/SiteKit.jsx";
import LodgeLayout from "../../components/lodge/LodgeLayout.jsx";
import SearchForm from "../../components/lodge/SearchForm.jsx";
import { EmptyState, ErrorState, LodgeImage, PropertyGrid, SectionTitle, Spinner, useLodgeUi } from "../../components/lodge/Shared.jsx";
import { useLoad, useShopMoney } from "../../data/shop.js";
import { useUser } from "../../context/Usercontext.jsx";
import { api } from "../../lib/api.js";
import { usePageMeta } from "../../components/ui/HeadManager.jsx";

const TRUST_ICONS = [ShieldCheck, Banknote, CalendarCheck, BadgeCheck];
const TYPE_ICONS = { lodge: Hotel, hotel_room: BedDouble, apartment: Building2, house: Home, villa: Castle, guesthouse: Key, studio: Tent, room: DoorOpen };

export default function LodgeHome() {
  const ui = useLodgeUi();
  const h = ui.home;
  const { token } = useUser();
  const { money } = useShopMoney();
  usePageMeta({ title: "H-Logement", description: h.lead });
  const { data, error, loading, reload } = useLoad(() => api.lodge.home(token), [token]);
  const empty = data && data.totals.properties === 0;
  const sections = data
    ? [[h.featuredTitle, data.featured], [h.topTitle, data.top_rated], [h.latestTitle, data.latest]].filter(([, l], i, arr) => l.length && (i < 2 || !arr.slice(0, i).some(([, prev]) => prev.length >= 4)))
    : [];

  return (
    <LodgeLayout>
      <PhotoHero photo="stay" kicker={h.eyebrow} Icon={BedDouble} title={h.title} lead={h.lead} dock={<SearchForm />}
        note={data && !empty && h.stats(data.totals.properties, data.totals.hosts).join(" · ")} />

      <Link to="/app/logement" className="group mb-10 flex items-center justify-between gap-4 rounded-3xl bg-surface p-5 ring-1 ring-line transition-shadow hover:shadow-[0_30px_60px_-36px_rgba(17,27,39,0.45)] sm:p-6">
        <span className="flex items-center gap-4"><span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-ink text-cream"><Footprints size={22} aria-hidden="true" /></span><span><span className="block font-semibold tracking-tight text-ink">{ui.walk.link}</span><span className="mt-0.5 block text-sm text-ink-soft">{ui.walk.linkLead}</span></span></span>
        <ArrowRight className="shrink-0 text-coffee transition-transform group-hover:translate-x-1" size={20} aria-hidden="true" />
      </Link>

      <Perks items={h.trust} icons={TRUST_ICONS} label="H-Logement" className="mb-16" />

      {loading && <Spinner label={ui.common.loading} />}
      {error && <ErrorState onRetry={reload} />}

      {data && data.cities.length > 0 && (
        <section className="mb-16">
          <SectionTitle title={h.citiesTitle} lead={h.citiesLead} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {data.cities.slice(0, 8).map((c) => (
              <Link key={c.city} to={`/logement/recherche?q=${encodeURIComponent(c.city)}`} className="group relative rounded-3xl overflow-hidden block aspect-[4/5] bg-latte-soft">
                <LodgeImage path={c.image} alt={c.city} ratio="absolute inset-0" className="group-hover:scale-105 transition-transform duration-700" />
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                <span className="absolute bottom-4 left-4 right-4 text-cream-fixed">
                  <span className="block font-display text-xl">{c.city}</span>
                  <span className="block text-xs text-cream-fixed/80">{h.cityCount(c.count)} · {h.cityFrom(money(c.min_price))}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {data && Object.keys(data.types).length > 0 && (
        <section className="mb-16">
          <SectionTitle title={h.typesTitle} />
          <div className="flex flex-wrap gap-3">
            {Object.entries(data.types).map(([t, n]) => {
              const Icon = TYPE_ICONS[t] || Home;
              return (
                <Link key={t} to={`/logement/recherche?type=${t}`} className="inline-flex items-center gap-3 rounded-full border border-line bg-surface px-5 py-3 text-sm text-ink hover:border-coffee-light transition">
                  <Icon size={18} className="text-coffee" /> {ui.typesPlural[t] || t} <span className="text-ink-faint">{n}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {sections.map(([title, items]) => (
        <section key={title} className="mb-16">
          <SectionTitle title={title} to="/logement/recherche" toLabel={h.seeAll} />
          <PropertyGrid items={items.slice(0, 4)} money={money} />
        </section>
      ))}

      {empty && (
        <div className="mb-16">
          <EmptyState icon={Hotel} title={h.emptyTitle} hint={h.emptyHint} action={<Link to="/logement/hote" className="rounded-full bg-ink text-cream text-sm font-medium px-6 py-3.5 hover:bg-coffee-dark">{h.hostCta}</Link>} />
        </div>
      )}

      <CtaBand photo="meeting" title={h.hostTitle} text={h.hostLead} to="/logement/hote" cta={h.hostCta} />
    </LodgeLayout>
  );
}
