"use client";
// Cadre commun des pages de compte (connexion, code, bienvenue), style /infos v4 : bleu ardoise clair, sombre graphite + ambre.
// Colonne de contenu à gauche (logo, retour, contenu, pied), grand panneau photo à droite sur ordinateur, bandeau photo
// compact au-dessus du contenu sur mobile. Vraies photos africaines (afrique-photos.js), aucun emoji.
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import { Link } from "@/port/router.jsx";
import { useTheme } from "@/port/context/ThemeContext.jsx";
import Logo from "@/components/brand/Logo.jsx";
import { PHOTOS } from "../afrique-photos.js";
import s from "../infos/infos.module.css";

export const EASE = [0.22, 1, 0.36, 1];
export const rise = (d = 0) => ({ initial: { opacity: 0, y: 14 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay: d, ease: EASE } });

/** Sur-titre en pastille, une seule couleur d'accent. */
export function Kicker({ children }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-latte-soft px-3.5 py-1.5 text-sm font-semibold text-coffee-dark">
      <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current" />{children}
    </span>
  );
}

/**
 * @param photo     clé de PHOTOS
 * @param panel     { kicker, title, lead, alt, chips: [{ label, Icon }], badge: { Icon, title, text } }
 * @param back      { to, label, short } lien en haut à droite (facultatif)
 * @param top       élément à droite du logo à la place du lien retour (facultatif)
 * @param footer    contenu en bas de colonne (mentions)
 * @param width     largeur max du contenu (classe Tailwind)
 */
export default function AuthFrame({ photo = "money", photoPos = "48% 40%", panel = {}, back, top, footer, width = "max-w-[26rem]", children }) {
  const { effective } = useTheme();
  const p = PHOTOS[photo] || PHOTOS.money;
  const chips = panel.chips || [];
  const Badge = panel.badge?.Icon;
  return (
    <div className={`${effective === "dark" ? s.appDark : s.slate} min-h-screen bg-cream text-ink`}>
      <main className="mx-auto grid min-h-screen max-w-[90rem] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <section className="flex flex-col px-5 pb-8 pt-5 sm:px-10 lg:px-16 xl:px-24">
          <header className="flex items-center justify-between gap-4">
            <Link to="/" className="flex items-center gap-2.5 font-display text-xl tracking-tight text-ink">
              <Logo size={32} title="" className="shrink-0" />
              H-Company
            </Link>
            {top || (back && (
              <Link to={back.to} className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium text-ink-soft ring-1 ring-line transition-colors hover:text-ink hover:ring-coffee-light">
                <ArrowLeft size={15} aria-hidden="true" /><span className="hidden sm:inline">{back.label}</span><span className="sm:hidden">{back.short || back.label}</span>
              </Link>
            ))}
          </header>

          {/* Bandeau photo, mobile et tablette uniquement (le grand panneau est à droite sur ordinateur). */}
          <motion.div {...rise(0)} className="relative mt-6 overflow-hidden rounded-[1.75rem] lg:hidden">
            <img src={p.src} alt="" width={p.w} height={p.h} decoding="async" style={{ objectPosition: photoPos }} className="h-36 w-full object-cover sm:h-48" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-fixed/80 via-ink-fixed/20 to-transparent" />
            {panel.title && <p className="absolute inset-x-5 bottom-4 font-display text-xl leading-tight text-cream-fixed sm:text-2xl">{panel.title}</p>}
          </motion.div>

          <div className="flex flex-1 items-center py-10 lg:py-14">
            <div className={`w-full ${width}`}>{children}</div>
          </div>

          {footer && <div className="max-w-[26rem] text-xs leading-relaxed text-ink-faint">{footer}</div>}
        </section>

        {/* Panneau visuel, ordinateur uniquement */}
        <aside className="relative hidden p-3 lg:block">
          <motion.div initial={{ opacity: 0, scale: 0.985 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: EASE }} className="sticky top-3 h-[calc(100vh-1.5rem)] min-h-[36rem] overflow-hidden rounded-[2rem] bg-ink-fixed">
            <img key={p.src} src={p.src} alt={panel.alt || ""} width={p.w} height={p.h} decoding="async" fetchPriority="high" style={{ objectPosition: photoPos }} className="absolute inset-0 h-full w-full object-cover" />
            <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-fixed via-ink-fixed/35 to-ink-fixed/5" />

            {panel.badge && (
              <motion.div {...rise(0.5)} className={`${s.float} absolute right-7 top-7 flex items-center gap-3 rounded-2xl bg-ink-fixed/55 px-4 py-3 text-cream-fixed shadow-[0_20px_40px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/15 backdrop-blur-xl`}>
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15"><Badge size={18} aria-hidden="true" /></span>
                <span className="leading-tight">
                  <span className="block text-sm font-semibold">{panel.badge.title}</span>
                  <span className="block text-xs text-cream-fixed/70">{panel.badge.text}</span>
                </span>
              </motion.div>
            )}

            <div className="absolute inset-x-0 bottom-0 px-10 pb-24 pt-10 xl:px-12">
              {panel.kicker && <motion.p {...rise(0.35)} className="text-sm font-semibold uppercase tracking-[0.16em] text-(--sl-accent-dark)">{panel.kicker}</motion.p>}
              {panel.title && <motion.h2 {...rise(0.42)} className="mt-3 max-w-lg font-display text-4xl leading-[1.08] tracking-tight text-cream-fixed xl:text-5xl">{panel.title}</motion.h2>}
              {panel.lead && <motion.p {...rise(0.48)} className="mt-4 max-w-md text-base leading-relaxed text-cream-fixed/75">{panel.lead}</motion.p>}
              {chips.length > 0 && (
                <motion.ul {...rise(0.55)} className="mt-7 flex flex-wrap gap-2">
                  {chips.map(({ label, Icon }) => (
                    <li key={label} className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-2 text-sm font-medium text-cream-fixed ring-1 ring-white/15 backdrop-blur-md">
                      {Icon && <Icon size={15} aria-hidden="true" />}{label}
                    </li>
                  ))}
                </motion.ul>
              )}
            </div>
          </motion.div>
        </aside>
      </main>
    </div>
  );
}
