// Gabarits de la Phase 1 : contenu en français uniquement (non traduit) ; la langue du contenu est déclarée (WCAG 3.1.2).
import SiteShell from "@/components/shells/SiteShell.jsx";
export default function Layout({ children }) { return <div lang="fr" className="contents"><SiteShell>{children}</SiteShell></div>; }
