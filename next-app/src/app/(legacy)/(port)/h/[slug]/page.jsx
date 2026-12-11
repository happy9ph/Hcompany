// /h/:slug (et /fr/h/…, /en/h/… qui réexportent cette page). Refonte v4 de décembre 2026 : gabarit propre aux pages de
// service dans src/components/h-services ; la page du port (src/port/pages/HServicePage.jsx) reste intacte.
import Page from "@/components/h-services/HServiceView.jsx";

export const metadata = { title: "HService Page — H-Company" };
export default function P() { return <Page />; }
