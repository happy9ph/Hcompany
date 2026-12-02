import Link from "next/link";
import NavLink from "@/components/NavLink.jsx";
import { CONSOLE_NAV } from "@/lib/nav.js";

// Coque des espaces de gestion (partenaire, agent, admin). Aucune donnée, aucune action administrative en M2.
export default function ConsoleShell({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-line bg-chocolate text-cream-fixed">
        <div className="mx-auto max-w-content px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-2">
          <Link href="/app" className="font-display text-xl">H-Company</Link>
          <nav aria-label="Espaces de gestion" className="flex flex-wrap gap-1">
            {CONSOLE_NAV.map((n) => <NavLink key={n.href} href={n.href} exact>{n.label}</NavLink>)}
          </nav>
        </div>
      </header>
      <div className="flex-1">{children}</div>
    </div>
  );
}
