// /partenaires/u-study (et /fr, /en) : refonte H-Learning de décembre 2026 (components/h-learning). La page du port (UstudyPage.jsx)
// reste intacte ; la logique (données, API, progression, paiement) est reprise à l'identique, seule la présentation change.
import Page from "@/components/h-learning/UStudyView.jsx";

export const metadata = { title: "Ustudy Page — H-Company" };
export default function P() { return <Page />; }
