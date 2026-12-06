import Link from "@/components/LocalLink.jsx"; // M2-A T6 : liens localisés sous /fr|/en (routes migrées seulement)
import Logo from "@/components/brand/Logo.jsx";
import ThemeToggle from "@/components/layout/ThemeToggle.jsx";
import Icon from "@/components/ui/Icon.jsx";

// Écrans de connexion / inscription : panneau de marque sombre (≥ lg) + zone de formulaire centrée.
export default function AuthShell({ children }) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <aside className="hidden flex-col justify-between bg-chocolate p-10 text-cream-fixed lg:flex">
        <Link href="/app" className="flex items-center gap-2"><Logo size={34} /><span className="font-display text-2xl font-semibold">H-Company</span></Link>
        <div>
          <p className="font-display text-4xl font-semibold leading-tight">Tout votre quotidien, au même endroit.</p>
          <ul className="mt-8 space-y-3 text-sm text-cream-fixed/80">{["Un seul compte pour tous les services", "Données protégées, paiements sécurisés", "Disponible sur mobile et ordinateur"].map((t) => <li key={t} className="flex items-center gap-3"><Icon name="CircleCheck" size={18} className="text-latte" />{t}</li>)}</ul>
        </div>
        <p className="text-xs text-cream-fixed/70">© H-Company</p>
      </aside>
      <div className="flex min-h-screen flex-col">
        <div className="flex items-center justify-between p-4 sm:px-8">
          <Link href="/app" className="flex items-center gap-2 lg:invisible"><Logo size={26} /><span className="whitespace-nowrap font-display text-lg font-semibold">H-Company</span></Link>
          <ThemeToggle />
        </div>
        <div className="flex flex-1 items-start justify-center px-4 pb-12 pt-4 sm:items-center sm:px-8"><div className="w-full max-w-md">{children}</div></div>
      </div>
    </div>
  );
}
