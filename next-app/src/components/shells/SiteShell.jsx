import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import NavLink from "@/components/NavLink.jsx";
import Logo from "@/components/brand/Logo.jsx";
import ThemeToggle from "@/components/layout/ThemeToggle.jsx";
import MobileMenu from "@/components/layout/MobileMenu.jsx";
import Button from "@/components/ui/Button.jsx";
import Icon from "@/components/ui/Icon.jsx";
import { SITE_NAV, FOOTER_NAV } from "@/lib/nav.js";

// Coque publique : en-tête collant, navigation de services (tiroir sur mobile), pied de page en colonnes.
// Aucun fournisseur de données : navigation statique uniquement (la session arrive avec le provider Utilisateur).
export default function SiteShell({ children }) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-content items-center gap-3 px-4 sm:px-6">
          <Link href="/app" className="flex items-center gap-2 rounded-lg" aria-label="H-Company, accueil"><Logo size={30} /><span className="whitespace-nowrap font-display text-xl font-semibold">H-Company</span></Link>
          <nav aria-label="Navigation principale" className="ml-4 hidden items-center gap-0.5 lg:flex">
            {SITE_NAV.map((n) => <NavLink key={n.href} href={n.href}>{n.label}</NavLink>)}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <ThemeToggle />
            <Button href="/connexion" variant="dark" size="sm" className="max-sm:hidden" icon="LogIn">Connexion</Button>
            <MobileMenu items={SITE_NAV} extra={[{ label: "Connexion", href: "/connexion", primary: true }, { label: "Créer un compte", href: "/creer-un-compte" }]} />
          </div>
        </div>
      </header>
      <div className="flex-1">{children}</div>
      <footer className="border-t border-line bg-surface">
        <div className="mx-auto grid max-w-content gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2"><Logo size={28} /><span className="font-display text-lg font-semibold">H-Company</span></div>
            <p className="mt-3 max-w-xs text-sm text-ink-soft">Une plateforme pour payer, voyager, se loger, manger, apprendre et acheter, au même endroit.</p>
          </div>
          <nav aria-label="Services"><h2 className="text-sm font-semibold">Services</h2><ul className="mt-3 space-y-2 text-sm text-ink-soft">{SITE_NAV.map((n) => <li key={n.href}><Link className="hover:text-ink hover:underline" href={n.href}>{n.label}</Link></li>)}</ul></nav>
          <nav aria-label="Pied de page"><h2 className="text-sm font-semibold">À propos</h2><ul className="mt-3 space-y-2 text-sm text-ink-soft">{FOOTER_NAV.map((n) => <li key={n.href}><Link className="hover:text-ink hover:underline" href={n.href}>{n.label}</Link></li>)}<li><Link className="hover:text-ink hover:underline" href="/demande-partenariat">Devenir partenaire</Link></li></ul></nav>
        </div>
        <div className="border-t border-line"><p className="mx-auto flex max-w-content items-center gap-2 px-4 py-4 text-xs text-ink-faint sm:px-6"><Icon name="Copyright" size={12} /> H-Company</p></div>
      </footer>
    </div>
  );
}
