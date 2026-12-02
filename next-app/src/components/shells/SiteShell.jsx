import Link from "next/link";
import NavLink from "@/components/NavLink.jsx";
import { SITE_NAV, FOOTER_NAV } from "@/lib/nav.js";

// Coque publique (équivalent M2 du site Vite). Aucun fournisseur de données : navigation statique uniquement.
export default function SiteShell({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-content px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/app" className="font-display text-xl text-ink">H-Company</Link>
          <nav aria-label="Navigation principale" className="flex flex-wrap gap-1">
            {SITE_NAV.map((n) => <NavLink key={n.href} href={n.href}>{n.label}</NavLink>)}
          </nav>
          <Link href="/connexion" className="ml-auto text-sm underline">Connexion</Link>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-line bg-surface">
        <nav aria-label="Pied de page" className="mx-auto max-w-content px-4 py-4 flex flex-wrap gap-4 text-sm text-ink-soft">
          {FOOTER_NAV.map((n) => <Link key={n.href} href={n.href} className="underline">{n.label}</Link>)}
        </nav>
      </footer>
    </div>
  );
}
