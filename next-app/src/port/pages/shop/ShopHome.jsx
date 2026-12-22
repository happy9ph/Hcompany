"use client";
import { Link } from "@/port/router.jsx";
import { ArrowRight, Banknote, ShieldCheck, ShoppingBag, Store, Truck, Tag, Shirt, Smartphone, Sofa, Sparkles, Utensils, Palette, Baby, Dumbbell, BookOpen, Car } from "lucide-react";
import { CtaBand, Perks, PhotoHero, glassBtn, lightBtn } from "@/components/site/SiteKit.jsx";
import ShopLayout from "../../components/shop/ShopLayout.jsx";
import { EmptyState, ErrorState, ProductGrid, SectionTitle, ShopImage, Spinner, Stars, useShopUi } from "../../components/shop/Shared.jsx";
import { useLoad, useShopMoney } from "../../data/shop.js";
import { useUser } from "../../context/Usercontext.jsx";
import { useLanguage } from "../../context/LanguageContext.jsx";
import { api } from "../../lib/api.js";
import { usePageMeta } from "../../components/ui/HeadManager.jsx";

const ICONS = { shirt: Shirt, smartphone: Smartphone, sofa: Sofa, sparkles: Sparkles, utensils: Utensils, palette: Palette, baby: Baby, dumbbell: Dumbbell, "book-open": BookOpen, car: Car, tag: Tag };
const TRUST_ICONS = [ShieldCheck, Truck, Store, Banknote];

export function ShopCard({ shop }) {
  const ui = useShopUi();
  return (
    <Link to={`/shopping/boutique/${shop.slug}`} className="group rounded-3xl border border-line bg-surface p-5 hover:border-coffee-light transition flex items-center gap-4">
      <ShopImage path={shop.logo} alt={shop.name} ratio="w-14 h-14" className="rounded-2xl shrink-0" />
      <div className="min-w-0">
        <p className="font-medium text-ink truncate">{shop.name}</p>
        <p className="text-xs text-ink-faint truncate">{shop.city || shop.tagline}</p>
        {shop.rating_count > 0 ? <Stars value={shop.rating_avg} size={12} /> : <p className="text-xs text-ink-faint">{ui.common.sold(shop.sold_count)}</p>}
      </div>
    </Link>
  );
}

export default function ShopHome() {
  const ui = useShopUi();
  const h = ui.home;
  const { lang } = useLanguage();
  const { token } = useUser();
  const { money } = useShopMoney();
  usePageMeta({ title: "H-Shopping", description: h.lead });
  const { data, error, loading, reload } = useLoad(() => api.shop.home(token), [token]);

  return (
    <ShopLayout>
      <PhotoHero photo="fabric" kicker={h.eyebrow} Icon={ShoppingBag} title={h.title} lead={h.lead}
        note={data && h.stats(data.stats.products, data.stats.shops, data.stats.agencies).join(" · ")}>
        <Link to="/shopping/produits" className={lightBtn}>{h.ctaShop}<ArrowRight size={16} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" /></Link>
        <Link to="/shopping/vendre" className={glassBtn}>{h.ctaSell}</Link>
      </PhotoHero>

      <Perks items={h.trust} icons={TRUST_ICONS} label="H-Shopping" className="mb-14" />

      {loading && <Spinner label={ui.common.loading} />}
      {error && <ErrorState onRetry={reload} />}
      {data && (
        <>
          {data.categories.filter((c) => !c.parent_id).length > 0 && (
            <section className="mb-14">
              <SectionTitle title={h.categoriesTitle} />
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                {data.categories.filter((c) => !c.parent_id).map((c) => {
                  const Icon = ICONS[c.icon] || Tag;
                  return (
                    <Link key={c.id} to={`/shopping/produits?categorie=${c.slug}`} className="rounded-2xl border border-line bg-surface p-4 hover:border-coffee-light transition flex items-center gap-3">
                      <span className="w-10 h-10 rounded-xl bg-latte-soft text-coffee flex items-center justify-center shrink-0"><Icon size={18} /></span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium text-ink leading-tight">{lang === "en" ? c.name_en : c.name_fr}</span>
                        <span className="block text-xs text-ink-faint">{c.product_count}</span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {data.free_shipping_threshold > 0 && (
            <p className="mb-10 rounded-2xl bg-latte-soft text-coffee text-sm px-5 py-3 text-center">{h.freeShip(money(data.free_shipping_threshold))}</p>
          )}

          {data.newest.length === 0 && <EmptyState icon={Store} title={h.empty} action={<Link to="/shopping/vendre" className="rounded-full bg-ink text-cream text-sm px-6 py-3">{h.ctaSell}</Link>} />}
          {data.featured.length > 0 && (
            <section className="mb-14">
              <SectionTitle title={h.featured} />
              <ProductGrid products={data.featured} />
            </section>
          )}
          {data.best_sellers.length > 0 && (
            <section className="mb-14">
              <SectionTitle title={h.best} to="/shopping/produits?tri=popular" toLabel={ui.common.seeAll} />
              <ProductGrid products={data.best_sellers} />
            </section>
          )}
          {data.newest.length > 0 && (
            <section className="mb-14">
              <SectionTitle title={h.newest} to="/shopping/produits" toLabel={ui.common.seeAll} />
              <ProductGrid products={data.newest} />
            </section>
          )}
          {data.shops.length > 0 && (
            <section className="mb-14">
              <SectionTitle title={h.shops} />
              <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {data.shops.map((s) => (
                  <ShopCard key={s.id} shop={s} />
                ))}
              </div>
            </section>
          )}
        </>
      )}

      <CtaBand photo="market" title={h.sellBandTitle} text={h.sellBandText} to="/shopping/vendre" cta={h.ctaSell} />
    </ShopLayout>
  );
}
