// Gabarits de la Phase 1 : contenu en français uniquement (non traduit) ; la langue du contenu est déclarée (WCAG 3.1.2).
import ConsoleShell from "@/components/shells/ConsoleShell.jsx";
export default function Layout({ children }) { return <div lang="fr" className="contents"><ConsoleShell>{children}</ConsoleShell></div>; }
