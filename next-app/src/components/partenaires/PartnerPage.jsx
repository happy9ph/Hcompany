"use client";
// /partenaires/lukondo et /partenaires/confismila — composition éditoriale « L'entreprise partenaire » (décembre 2026).
// Reprend tout le contenu et les interactions de src/port/pages/PartnerDetail.jsx (texte, étapes, visuel, chiffres,
// contact, FAQ, autres partenaires) sans modifier ce fichier. Les services liés viennent de hServicePages.js (champ partner).
import { useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Mail } from "lucide-react";
import NavBar from "@/port/components/layout/NavBar.jsx";
import Footer from "@/port/components/layout/Footer.jsx";
import BackLink from "@/port/components/ui/BackLink.jsx";
import ContactModal from "@/port/components/sections/ContactModal.jsx";
import ServicePhoto from "@/port/components/art/ServicePhoto.jsx";
import { Link, Navigate } from "@/port/router.jsx";
import { useLanguage } from "@/port/context/LanguageContext.jsx";
import { usePageMeta } from "@/port/components/ui/HeadManager.jsx";
import { PARTNER_META, getPartnerContent, findPartnerBySlug } from "@/port/data/partners.js";
import { SERVICE_ORDER, SERVICE_PAGES, getServicePage, servicePath } from "@/port/data/hServicePages.js";
import { DISPLAY_L, FaqList, GOLD, H2, Kicker, pad, rd } from "@/components/redesign/shared.jsx";

const CONTACTABLE_SLUGS = ["lukondo", "confismila"]; // identique au port

export default function PartnerPage({ slug }) {
  const { t, lang } = useLanguage();
  const [contactOpen, setContactOpen] = useState(false);
  const meta = findPartnerBySlug(slug);
  const content = meta ? getPartnerContent(t, meta) : null;
  usePageMeta(meta ? { title: meta.name, description: content?.text } : null);
  if (!meta) return <Navigate to="/infos#partenaires" replace />;

  const others = PARTNER_META.filter((p) => p.slug !== slug).slice(0, 3);
  const operated = SERVICE_ORDER.filter((k) => SERVICE_PAGES[k]?.partner === meta.key);
  const faqRaw = t(`faq.partner.${meta.key}`);
  const faq = Array.isArray(faqRaw) ? faqRaw : [];
  const contactable = CONTACTABLE_SLUGS.includes(meta.slug);

  return (
    <div className="min-h-screen bg-cream text-ink">
      <NavBar />
      <main>
        {/* ── Ouverture éditoriale ──────────────────────────────────── */}
        <section id="haut" className="bg-surface px-5 sm:px-6 pt-28 sm:pt-36 pb-20 sm:pb-28">
          <div className="mx-auto grid max-w-content gap-12 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
            <div>
              <BackLink to="/infos#partenaires" className="mb-10 inline-flex w-fit items-center gap-1.5 text-sm text-ink-soft hover:text-ink"><ArrowLeft size={14} aria-hidden="true" />{t("partners.heading")}</BackLink>
              <Kicker>{t("partners.label")}</Kicker>
              <h1 className="mt-5 font-display italic text-ink" style={{ ...DISPLAY_L, fontSize: "clamp(3.2rem, 1.2rem + 7vw, 8rem)" }}>{meta.name}</h1>
              <p className="mt-6 text-xl sm:text-2xl font-medium text-coffee">{content.role}</p>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-soft">{content.text}</p>
            </div>
            <div className="relative overflow-hidden rounded-[2rem] p-6 sm:p-8 text-cream-fixed" style={{ background: meta.gradient }}>
              <span aria-hidden="true" className="pointer-events-none absolute -right-4 -top-10 font-display italic text-[11rem] leading-none text-cream-fixed/10">{meta.initial}</span>
              {meta.Visual ? <div className="relative"><meta.Visual /></div> : <div className="h-56" />}
            </div>
          </div>
        </section>

        {/* ── Services opérés sur H-Company ─────────────────────────── */}
        {operated.length > 0 && (
          <section aria-label={t("partners.howItWorks")} className="bg-surface px-5 sm:px-6 pb-20 sm:pb-28">
            <ul className={`mx-auto grid max-w-content gap-4 ${operated.length > 1 ? "sm:grid-cols-2" : ""}`}>
              {operated.map((k) => {
                const p = getServicePage(k, lang);
                return (
                  <li key={k} className={rd.reveal}>
                    <Link to={servicePath(k)} className="group relative flex h-64 sm:h-72 flex-col justify-end overflow-hidden rounded-3xl bg-ink-fixed p-7 text-cream-fixed">
                      <ServicePhoto name={k} className="absolute inset-0 h-full w-full transition-transform duration-700 group-hover:scale-105" />
                      <span aria-hidden="true" className={`${rd.shade} absolute inset-0`} />
                      <span className="relative text-xs font-semibold uppercase tracking-wider" style={{ color: GOLD }}>{p.category}</span>
                      <span className="relative mt-2 font-display text-3xl">{p.name}</span>
                      <span className="relative mt-1 max-w-md text-sm text-cream-fixed/75">{p.tagline}</span>
                      <ArrowUpRight size={20} aria-hidden="true" className="absolute right-6 top-6 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {/* ── Récit + fonctionnement ────────────────────────────────── */}
        <section className="bg-cream px-5 sm:px-6 py-24 sm:py-36">
          <div className="mx-auto max-w-content">
            <p className={`${rd.reveal} mx-auto max-w-4xl text-center font-display text-3xl sm:text-[2.6rem] leading-[1.25] text-ink`}>{content.longText}</p>

            <div className="mt-20 sm:mt-28 grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
              <div>
                <Kicker>{t("partners.howItWorks")}</Kicker>
                <h2 className={`${H2} mt-5 italic text-ink`}>{meta.name}</h2>
                <dl className="mt-10 grid grid-cols-3 gap-3">
                  {content.stats.map((st) => (
                    <div key={st.label} className="rounded-2xl bg-surface p-4">
                      <dt className="sr-only">{st.label}</dt>
                      <dd className="font-display text-2xl text-ink">{st.value}</dd>
                      <dd className="mt-1 text-xs leading-tight text-ink-soft">{st.label}</dd>
                    </div>
                  ))}
                </dl>
              </div>
              <ol className="border-t border-line">
                {content.highlights.map((hl, i) => (
                  <li key={hl} className={`${rd.reveal} flex items-baseline gap-6 border-b border-line py-7`}>
                    <span className="font-display text-4xl text-coffee">{pad(i + 1)}</span>
                    <span className="font-display text-2xl sm:text-3xl leading-snug text-ink">{hl}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* ── Contact sur fond sombre ───────────────────────────────── */}
        <section id="contact" className={`${rd.anchor} bg-ink-fixed px-5 sm:px-6 py-24 sm:py-32 text-cream-fixed`}>
          <div className="mx-auto max-w-4xl text-center">
            <p className="font-display italic text-5xl sm:text-7xl leading-none">{meta.name}</p>
            <p className="mx-auto mt-6 max-w-xl text-lg text-cream-fixed/70">{content.role}</p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-8">
              {contactable && (
                <button type="button" onClick={() => setContactOpen(true)} className="inline-flex items-center justify-center gap-2 rounded-full bg-cream-fixed px-8 py-4 text-base font-medium text-ink-fixed transition-opacity hover:opacity-90">
                  <Mail size={17} aria-hidden="true" />{t("partners.contactThis")} {meta.name}
                </button>
              )}
              <Link to="/infos#rejoindre" className="group inline-flex items-center gap-1.5 text-base font-medium hover:underline underline-offset-4" style={{ color: GOLD }}>
                {t("partners.workWith")} {meta.name}<ArrowRight size={17} aria-hidden="true" className="transition-transform group-hover:translate-x-0.5" />
              </Link>
            </div>
          </div>
        </section>

        {/* ── FAQ du partenaire ─────────────────────────────────────── */}
        {faq.length > 0 && (
          <section id="faq" className={`${rd.anchor} bg-surface px-5 sm:px-6 py-24 sm:py-32`}>
            <div className="mx-auto max-w-3xl">
              <div className={`${rd.reveal} text-center`}>
                <Kicker>{t("faq.eyebrow")}</Kicker>
                <h2 className={`${H2} mt-5 italic text-ink`}>{`${meta.name} : ${String(t("faq.heading")).toLowerCase()}`}</h2>
              </div>
              <div className="mt-14"><FaqList items={faq} /></div>
            </div>
          </section>
        )}

        {/* ── Autres partenaires ────────────────────────────────────── */}
        <section className="bg-cream px-5 sm:px-6 py-24 sm:py-28">
          <div className="mx-auto max-w-content">
            <Kicker>{t("partners.heading")}</Kicker>
            <h2 className="mt-4 font-display text-3xl sm:text-4xl text-ink">{t("partners.otherPartners")}</h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-3">
              {others.map((p) => (
                <li key={p.slug} className={rd.reveal}>
                  <Link to={`/partenaires/${p.slug}`} className="group flex h-52 flex-col justify-between rounded-3xl p-6 text-cream-fixed transition-transform duration-300 hover:-translate-y-1" style={{ background: p.gradient }}>
                    <span className="flex items-start justify-between">
                      <span className="font-display italic text-6xl leading-none text-cream-fixed/90">{p.initial}</span>
                      <ArrowUpRight size={18} aria-hidden="true" className="text-cream-fixed/70" />
                    </span>
                    <span className="font-display italic text-2xl">{p.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <Footer />
      {contactOpen && <ContactModal onClose={() => setContactOpen(false)} context={`${t("partners.contactThis")} ${meta.name}`} />}
    </div>
  );
}
