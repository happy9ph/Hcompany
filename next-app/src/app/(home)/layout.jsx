import PortProviders from "@/port/PortProviders.jsx";
// Pages qui portent leur propre en-tête et pied de page (reprise de Vite) : pas de SiteShell.
export default function HomeGroupLayout({ children }) { return <PortProviders>{children}</PortProviders>; }
