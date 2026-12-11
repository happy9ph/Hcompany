import PortProviders from "@/port/PortProviders.jsx";
// Pages qui portent leur propre en-tête et pied de page (reprise de Vite). La langue vient de l'URL.
export default async function HomeLangLayout({ children }) { const lang = "en"; return <PortProviders lang={lang}>{children}</PortProviders>; }
