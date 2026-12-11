import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import NavLink from "@/components/NavLink.jsx";
import Logo from "@/components/brand/Logo.jsx";
import ThemeToggle from "@/components/layout/ThemeToggle.jsx";
import { CONSOLE_NAV } from "@/lib/nav.js";
import s from "@/components/console/console.module.css";

// Coque des espaces de gestion : barre latérale bleu nuit (≥ lg), onglets en haut sur mobile.
// Palette « bleu ardoise » de /infos v4 (clair et sombre), portée par l'enveloppe. Aucune donnée, aucune action administrative.
export default function ConsoleShell({ children }) {
  return (
    <div className={`${s.slate} min-h-screen lg:grid lg:grid-cols-[15.5rem_1fr]`}>
      <aside aria-label="Menu des espaces de gestion" className={`${s.side} hidden lg:block`}><div className="sticky top-0 flex h-screen flex-col p-4">
        <Link href="/app" className="flex items-center gap-2.5 px-2 py-1.5"><Logo size={28} /><span className="whitespace-nowrap text-[1.05rem] font-semibold tracking-tight">H-Company</span></Link>
        <p className={`${s.sideLabel} mt-8 px-3`}>Espaces de gestion</p>
        <nav aria-label="Espaces de gestion" className="mt-2 space-y-1">{CONSOLE_NAV.map((n) => <NavLink key={n.href} href={n.href} exact icon={n.icon} variant="dark-side">{n.label}</NavLink>)}</nav>
        <div className="mt-auto rounded-xl border border-white/10 bg-white/[0.04] p-3.5">
          <p className="text-sm font-medium text-cream-fixed">Besoin d&apos;aide ?</p>
          <p className="mt-1 text-xs leading-relaxed text-cream-fixed/60">L&apos;équipe partenaires répond en moins de 24 h.</p>
        </div>
        <Link href="/app" className="mt-3 rounded-xl px-3 py-2.5 text-sm text-cream-fixed/70 hover:bg-white/8 hover:text-cream-fixed">← Retour à l&apos;application</Link>
      </div></aside>
      <div className="min-w-0">
        <header className={`${s.topbar} sticky top-0 z-30 flex h-14 items-center gap-2 px-4 sm:px-6`}>
          <Link href="/app" className="flex items-center gap-2 lg:hidden" aria-label="H-Company, accueil"><Logo size={24} /></Link>
          <nav aria-label="Espaces de gestion" className="no-scrollbar flex flex-1 gap-1 overflow-x-auto lg:hidden">{CONSOLE_NAV.map((n) => <NavLink key={n.href} href={n.href} exact>{n.label}</NavLink>)}</nav>
          <div className="ml-auto"><ThemeToggle /></div>
        </header>
        <div>{children}</div>
      </div>
    </div>
  );
}
