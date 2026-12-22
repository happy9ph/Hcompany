"use client";
import { useNavigate } from "@/port/router.jsx";
import { ArrowRight, Bus, ShieldCheck, Ticket, Undo2 } from "lucide-react";
import { CtaBand, Perks, PhotoHero } from "@/components/site/SiteKit.jsx";
import TransportLayout, { SearchForm, Spinner, useTransportUi } from "../../components/transport/Shared.jsx";
import { useLoad, useShopMoney } from "../../data/shop.js";
import { api } from "../../lib/api.js";
import { searchQuery, todayISO } from "../../lib/transport.js";
import { usePageMeta } from "../../components/ui/HeadManager.jsx";

const ICONS = [ShieldCheck, Ticket, Undo2];

export default function TransportHome() {
  const ui = useTransportUi();
  const h = ui.home;
  const navigate = useNavigate();
  const { money } = useShopMoney();
  usePageMeta({ title: h.eyebrow });
  const { data: routes, loading } = useLoad(() => api.transport.popular(), []);
  const go = (v) => navigate(`/transport/recherche?${searchQuery(v)}`);

  return (
    <TransportLayout>
      <PhotoHero photo="bus" kicker={h.eyebrow} Icon={Bus} title={h.title} lead={h.lead} dock={<SearchForm onSubmit={go} />} />

      <section className="py-8">
        <h2 className="font-display text-3xl tracking-[-0.015em] text-ink">{h.popular}</h2>
        <p className="text-sm text-ink-soft mt-1 mb-5">{h.popularLead}</p>
        {loading ? <Spinner label={ui.common.loading} /> : !routes?.length ? (
          <p className="rounded-3xl border border-dashed border-line p-8 text-sm text-ink-soft">{h.noPopular}</p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {routes.map((r) => (
              <button key={`${r.origin}-${r.destination}`} onClick={() => go({ origin: r.origin, destination: r.destination, date: todayISO() })} className="text-left rounded-3xl border border-line bg-surface p-5 hover:border-coffee-light hover:shadow-lg hover:shadow-coffee/5 transition">
                <p className="font-medium text-ink flex items-center gap-2">{r.origin} <ArrowRight size={14} className="text-ink-faint" /> {r.destination}</p>
                <p className="text-sm text-coffee mt-2">{h.from(money(r.min_price))}</p>
                <p className="text-xs text-ink-faint mt-1">{h.trips(r.trips)}</p>
              </button>
            ))}
          </div>
        )}
      </section>

      <Perks items={h.trust} icons={ICONS} label="H-Transport" className="py-8" />

      <CtaBand photo="parcel" title={h.operatorTitle} text={h.operatorText} to="/transport/agence" cta={h.operatorCta} className="mt-6" />
    </TransportLayout>
  );
}
