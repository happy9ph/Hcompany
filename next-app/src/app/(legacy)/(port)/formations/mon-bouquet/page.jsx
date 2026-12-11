// /formations/mon-bouquet : refonte H-Learning de décembre 2026 (components/h-learning). La page du port (MySubscription.jsx)
// reste intacte ; la logique (données, API, progression, paiement) est reprise à l'identique, seule la présentation change.
import Page from "@/components/h-learning/SubscriptionView.jsx";

export const metadata = { title: "My Subscription — H-Company" };
export default function P() { return <Page />; }
