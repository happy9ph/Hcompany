// /formations/inscription : refonte H-Learning de décembre 2026 (components/h-learning). La page du port (InPersonRegistration.jsx)
// reste intacte ; la logique (données, API, progression, paiement) est reprise à l'identique, seule la présentation change.
import Page from "@/components/h-learning/RegistrationView.jsx";

export const metadata = { title: "In Person Registration — H-Company" };
export default function P() { return <Page />; }
