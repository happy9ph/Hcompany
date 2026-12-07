"use client";
// /services/:slug — composition « La fiche d'expertise » (décembre 2026) : ouverture sombre, dossier en deux colonnes
// (colonne de demande fixe + prestations numérotées), fiches voisines. Reprend le contenu et les liens de
// src/port/pages/ServiceDetail.jsx sans modifier ce fichier (prix « à partir de » et unité : données existantes).
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import NavBar from "@/port/components/layout/NavBar.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import BackLink from "@/port/components/ui/BackLink.jsx";
import { TradeArt } from "@/port/components/art/ServiceArt.jsx";
import { Link, Navigate } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { SERVICES_META, UNIT_LABEL, findServiceBySlug } from "@/port/data/services.js";
import { DISPLAY_XL, GOLD, Kicker, pad, rd } from "@/components/redesign/shared.jsx";

// Libellés déjà présents dans le port (ServiceDetail.jsx), repris tels quels.
const COPY = {
  fr: { breakdown: "Détail de la prestation", included: "Ce qui est inclus", quote: "Devis ajusté à votre besoin exact.", also: "À explorer aussi", others: "Autres services" },
  en: { breakdown: "Service breakdown", included: "What's included", quote: "Quote adjusted to your exact needs.", also: "Also worth exploring", others: "Other services" },
};

export default function ServicePage({ slug }) {
  const { t, lang } = useLanguage();
  const c = COPY[lang] || COPY.fr;
  const meta = findServiceBySlug(slug);
  const name = meta ? t(`services.${meta.key}n`) : null;
  const text = meta ? t(`services.${meta.key}t`) : null;
  usePageMeta(meta ? { title: name, description: text } : null);
  if (!meta) return <Navigate to="/infos#marketplace" replace />;

  const category = t(`services.categories.${meta.categoryKey}`);
  const unit = (UNIT_LABEL[lang] || UNIT_LABEL.fr)[meta.unitKey];
  const features = t(`services.${meta.key}features`);
  const featureList = Array.isArray(features) ? features : [];
  const tag = meta.tagKey ? t(`services.${meta.tagKey}`) : null;
  const otherServices = SERVICES_META.filter((x) => x.slug !== slug).slice(0, 3);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <NavBar onDark />
      <main>
        {/* ── Ouverture sombre ──────────────────────────────────────── */}
        <section id="haut" className="relative isolate overflow-hidden bg-ink-fixed px-5 sm:px-6 pt-32 sm:pt-40 pb-20 sm:pb-28 text-cream-fixed">
          <div aria-hidden="true" className="absolute inset-y-0 right-0 -z-10 w-full opacity-25 md:w-1/2 md:opacity-40">
            <TradeArt name={meta.categoryKey} className="h-full w-full" />
            <span className="absolute inset-0 bg-gradient-to-r from-ink-fixed via-ink-fixed/70 to-transparent" />
          </div>
          <div className="mx-auto max-w-content">
            <BackLink to="/infos#marketplace" className="mb-10 inline-flex w-fit items-center gap-1.5 text-sm text-cream-fixed/70 hover:text-cream-fixed"><ArrowLeft size={14} aria-hidden="true" />{t("services.heading")}</BackLink>
            <div className="flex flex-wrap items-center gap-3">
              <Kicker dark>{category}</Kicker>
              {tag && <span className="rounded-full bg-cream-fixed/15 px-3 py-1 text-xs font-semibold">{tag}</span>}
            </div>
            <h1 className="mt-6 max-w-5xl font-display" style={DISPLAY_XL}>{name}</h1>
            <p className="mt-8 max-w-2xl text-lg sm:text-xl leading-relaxed text-cream-fixed/75">{text}</p>
          </div>
        </section>

        {/* ── Dossier : demande + prestations ───────────────────────── */}
        <section className="bg-surface px-5 sm:px-6 py-24 sm:py-32">
          <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
            <aside className="h-fit rounded-3xl bg-cream p-7 sm:p-9 lg:sticky lg:top-28">
              <p className="text-sm font-medium text-ink-faint">{t("services.priceFrom")}</p>
              <p className="mt-2 font-display text-5xl text-ink">{meta.priceFrom} $<span className="font-sans text-base text-ink-soft"> /{unit}</span></p>
              <p className="mt-3 text-sm text-ink-soft">{c.quote}</p>
              <Link to="/infos#rejoindre" className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-ink py-4 text-sm font-medium text-cream transition-colors hover:bg-coffee-dark">
                {t("services.request")}<ArrowRight size={15} aria-hidden="true" />
              </Link>
            </aside>

            {featureList.length > 0 && (
              <div>
                <Kicker>{c.breakdown}</Kicker>
                <h2 className="mt-5 font-display italic text-4xl sm:text-6xl leading-[1.04] text-ink">{c.included}</h2>
                <ol className="mt-12 border-t border-line">
                  {featureList.map((f, i) => (
                    <li key={f} className={`${rd.reveal} grid grid-cols-[3.5rem_1fr] items-baseline gap-4 border-b border-line py-7 sm:grid-cols-[5rem_1fr]`}>
                      <span className="font-display text-3xl sm:text-4xl" style={{ color: "var(--color-coffee)" }}>{pad(i + 1)}</span>
                      <span className="text-xl sm:text-2xl leading-snug text-ink">{f}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>

        {/* ── Fiches voisines ───────────────────────────────────────── */}
        <section className="bg-cream px-5 sm:px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-content">
            <Kicker>{c.also}</Kicker>
            <h2 className="mt-4 font-display text-3xl sm:text-4xl text-ink">{c.others}</h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-3">
              {otherServices.map((x) => (
                <li key={x.slug} className={rd.reveal}>
                  <Link to={`/services/${x.slug}`} className="group relative flex h-64 flex-col justify-end overflow-hidden rounded-3xl bg-ink-fixed p-6 text-cream-fixed">
                    <TradeArt name={x.categoryKey} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105" />
                    <span aria-hidden="true" className={`${rd.shade} absolute inset-0`} />
                    <span className="relative text-xs font-semibold uppercase tracking-wider" style={{ color: GOLD }}>{t(`services.categories.${x.categoryKey}`)}</span>
                    <span className="relative mt-2 font-display text-2xl">{t(`services.${x.key}n`)}</span>
                    <ArrowUpRight size={18} aria-hidden="true" className="absolute right-5 top-5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
