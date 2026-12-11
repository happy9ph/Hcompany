// /formations/bouquets : refonte H-Learning de décembre 2026 (components/h-learning). La page du port (PlansPage.jsx)
// reste intacte ; la logique (données, API, progression, paiement) est reprise à l'identique, seule la présentation change.
import Page from "@/components/h-learning/PlansView.jsx";

export const metadata = { title: "Plans Page — H-Company" };
export default function P() { return <Page />; }
