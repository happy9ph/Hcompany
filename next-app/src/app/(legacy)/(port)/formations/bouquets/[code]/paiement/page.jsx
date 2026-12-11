// /formations/bouquets/:code/paiement : refonte H-Learning de décembre 2026 (components/h-learning). La page du port (Checkout.jsx)
// reste intacte ; la logique (données, API, progression, paiement) est reprise à l'identique, seule la présentation change.
import Page from "@/components/h-learning/CheckoutView.jsx";

export const metadata = { title: "Checkout — H-Company" };
export default function P() { return <Page />; }
