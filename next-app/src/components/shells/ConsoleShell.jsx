import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import NavLink from "@/components/NavLink.jsx";
import Logo from "@/components/brand/Logo.jsx";
import ThemeToggle from "@/components/layout/ThemeToggle.jsx";
import { CONSOLE_NAV } from "@/lib/nav.js";

// Coque des espaces de gestion : barre latérale sombre (≥ lg), onglets en haut sur mobile.
// Aucune donnée, aucune action administrative.
export default function ConsoleShell({ children }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15rem_1fr]">
      <aside aria-label="Menu des espaces de gestion" className="hidden flex-col bg-chocolate p-4 text-cream-fixed lg:flex">
        <Link href="/app" className="flex items-center gap-2 px-2 py-2"><Logo size={28} /><span className="whitespace-nowrap font-display text-lg font-semibold">H-Company</span></Link>
        <p className="mt-6 px-3 text-xs font-semibold uppercase tracking-wider text-cream-fixed/75">Espaces de gestion</p>
        <nav aria-label="Espaces de gestion" className="mt-2 space-y-1">{CONSOLE_NAV.map((n) => <NavLink key={n.href} href={n.href} exact icon={n.icon} variant="dark-side">{n.label}</NavLink>)}</nav>
        <Link href="/app" className="mt-auto rounded-xl px-3 py-2.5 text-sm text-cream-fixed/80 hover:bg-white/8 hover:text-cream-fixed">← Retour à l&apos;application</Link>
      </aside>
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex items-center gap-2 border-b border-line bg-surface/90 px-4 py-2 backdrop-blur sm:px-6">
          <Link href="/app" className="flex items-center gap-2 lg:hidden" aria-label="H-Company, accueil"><Logo size={24} /></Link>
          <nav aria-label="Espaces de gestion" className="no-scrollbar flex flex-1 gap-1 overflow-x-auto lg:hidden">{CONSOLE_NAV.map((n) => <NavLink key={n.href} href={n.href} exact>{n.label}</NavLink>)}</nav>
          <div className="ml-auto"><ThemeToggle /></div>
        </header>
        <div>{children}</div>
      </div>
    </div>
  );
}
