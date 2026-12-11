import PortProviders from "@/components/providers/SiteProviders.jsx";
import { getRequestLang } from "@/lib/lang-server.js";
// Pages qui portent leur propre en-tête et pied de page (reprise de Vite) : pas de SiteShell.
export default async function HomeGroupLayout({ children }) { return <PortProviders lang={await getRequestLang()}>{children}</PortProviders>; }
