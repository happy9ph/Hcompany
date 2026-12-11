// /partenaires/:slug (et /fr, /en qui réexportent cette page). Refonte v4 de décembre 2026 : src/components/partenaires.
// La page du port (src/port/pages/PartnerDetail.jsx) reste intacte.
import Page from "@/components/partenaires/PartnerView.jsx";

export const metadata = { title: "Partner Detail — H-Company" };
export default function P() { return <Page />; }
