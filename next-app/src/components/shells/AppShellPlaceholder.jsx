import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import NavLink from "@/components/NavLink.jsx";
import Logo from "@/components/brand/Logo.jsx";
import ThemeToggle from "@/components/layout/ThemeToggle.jsx";
import Button from "@/components/ui/Button.jsx";
import { APP_NAV, SITE_NAV } from "@/lib/nav.js";

// Coque /app : barre latérale (≥ lg), barre haute, barre d'onglets basse sur mobile. Pas de portefeuille ni de session.
export default function AppShell({ children }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[15.5rem_1fr]">
      <aside aria-label="Menu latéral" data-app-sidebar className="sticky top-0 hidden h-screen flex-col border-r border-line bg-surface p-4 lg:flex">
        <Link href="/app" className="flex items-center gap-2 px-2 py-2"><Logo size={28} /><span className="whitespace-nowrap font-display text-lg font-semibold">H-Company</span></Link>
        <nav aria-label="Navigation de l'application" className="mt-6 space-y-1">{APP_NAV.map((n) => <NavLink key={n.href} href={n.href} exact={n.href === "/app"} icon={n.icon} variant="side">{n.label}</NavLink>)}</nav>
        <p className="mt-6 px-3 text-xs font-semibold uppercase tracking-wider text-ink-faint">Services</p>
        <nav aria-label="Services" className="mt-2 space-y-1">{SITE_NAV.filter((n) => !["/money", "/transport", "/logement"].includes(n.href)).map((n) => <NavLink key={n.href} href={n.href} icon={n.icon} variant="side">{n.label}</NavLink>)}</nav>
        <div className="mt-auto"><Button href="/demande-partenariat" variant="secondary" size="sm" className="w-full" icon="Handshake">Devenir partenaire</Button></div>
      </aside>
      <div className="min-w-0 pb-16 lg:pb-0">
        <header data-app-topbar className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-line bg-surface/90 px-4 backdrop-blur sm:px-6">
          <Link href="/app" className="flex items-center gap-2 lg:hidden" aria-label="H-Company, accueil"><Logo size={26} /><span className="whitespace-nowrap font-display text-lg font-semibold">H-Company</span></Link>
          <div className="ml-auto flex items-center gap-1.5"><ThemeToggle /><Button href="/connexion" size="sm" variant="dark" icon="LogIn">Connexion</Button></div>
        </header>
        <div>{children}</div>
      </div>
      <nav aria-label="Navigation mobile" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        {APP_NAV.slice(0, 5).map((n) => <NavLink key={n.href} href={n.href} exact={n.href === "/app"} icon={n.icon} variant="tab">{n.label}</NavLink>)}
      </nav>
    </div>
  );
}
