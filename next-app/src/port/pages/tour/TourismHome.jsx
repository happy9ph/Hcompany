"use client";
import { Link } from "@/port/router.jsx";
import { CalendarCheck, Compass, Mountain, Search } from "lucide-react";
import { CtaBand, Perks, PhotoHero } from "@/components/site/SiteKit.jsx";
import TourLayout, { EmptyState, ErrorState, Spinner, TourCard, useTourUi } from "../../components/tourism/Shared.jsx";
import TourSearchForm from "../../components/tourism/SearchForm.jsx";
import { useLoad } from "../../data/shop.js";
import { api } from "../../lib/api.js";
import { usePageMeta } from "../../components/ui/HeadManager.jsx";

export default function TourismHome() {
  const ui = useTourUi();
  const h = ui.home;
  usePageMeta({ title: "H-Tourisme", description: h.lead });
  const { data, error, loading, reload } = useLoad(() => api.tour.home(), []);
  const icons = [Search, CalendarCheck, Compass];
  return (
    <TourLayout>
      <PhotoHero photo="falls" kicker={h.eyebrow} Icon={Mountain} title={h.title} lead={h.lead} dock={<TourSearchForm cities={data?.cities || []} />} />
      {loading && !data ? <Spinner label={ui.common.loading} /> : error && !data ? <ErrorState onRetry={reload} /> : (
        <>
          {data.featured?.length > 0 ? (
            <section className="mb-14"><h2 className="font-display text-3xl tracking-[-0.015em] text-ink mb-5">{h.featured}</h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">{data.featured.map((t, i) => <TourCard key={t.id} t={t} index={i} />)}</div></section>
          ) : <EmptyState icon={Mountain} title={h.empty} hint={h.emptyHint} />}
          {data.categories?.length > 0 && (
            <section className="mb-14"><h2 className="font-display text-3xl tracking-[-0.015em] text-ink mb-5">{h.byCat}</h2>
              <div className="flex flex-wrap gap-2.5">{data.categories.map((c) => <Link key={c.key} to={`/tourisme/recherche?category=${c.key}`} className="rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-ink hover:border-coffee-light">{ui.cats[c.key] || c.key} <span className="text-ink-faint">· {c.count}</span></Link>)}</div></section>
          )}
          {data.cities?.length > 1 && (
            <section className="mb-14"><h2 className="font-display text-3xl tracking-[-0.015em] text-ink mb-5">{h.cities}</h2>
              <div className="flex flex-wrap gap-2.5">{data.cities.map((c) => <Link key={c.city} to={`/tourisme/recherche?city=${encodeURIComponent(c.city)}`} className="rounded-full border border-line bg-surface px-4 py-2.5 text-sm text-ink hover:border-coffee-light">{c.city} <span className="text-ink-faint">· {c.count}</span></Link>)}</div></section>
          )}
        </>
      )}
      <Perks items={h.steps} icons={icons} label="H-Tourisme" className="my-14" />
      <CtaBand photo="stay" title={h.proTitle} text={h.proLead} to="/tourisme/pro" cta={h.proCta} />
    </TourLayout>
  );
}
