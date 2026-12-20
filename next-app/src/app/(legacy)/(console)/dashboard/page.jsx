// Lot 2 : espace partenaire RÉEL (page Vite portée, 23 appels API : modules, offres, contrat, facturation, activité…), à la place de
// l'aperçu « PartnerConsole » (données fictives). Habillage bleu ardoise conservé par SlateScope, comme /admin. Gardes d'accès : celles de la page.
import Page from "@/port/pages/PartnerDashboard.jsx";
import SlateScope from "@/components/console/SlateScope.jsx";

export const metadata = { title: "Partner Dashboard — H-Company" };
export default function P() { return <SlateScope><Page /></SlateScope>; }
