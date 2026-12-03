import Link from "next/link";
import NavLink from "@/components/NavLink.jsx";
import { APP_NAV } from "@/lib/nav.js";

// Équivalent M2 d'AppShell (Vite) : barre d'onglets /app. Pas de portefeuille, pas de panier, pas de session.
export default function AppShellPlaceholder({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-line bg-surface">
        <div className="mx-auto max-w-content px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/app" className="font-display text-xl text-ink">H-Company</Link>
          <nav aria-label="Navigation de l'application" className="flex flex-wrap gap-1">
            {APP_NAV.map((n) => <NavLink key={n.href} href={n.href} exact={n.href === "/app"}>{n.label}</NavLink>)}
          </nav>
        </div>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
