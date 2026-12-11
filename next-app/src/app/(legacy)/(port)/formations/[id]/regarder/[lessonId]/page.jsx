// /formations/:id/regarder/:lessonId : refonte H-Learning de décembre 2026 (components/h-learning). La page du port (CoursePlayer.jsx)
// reste intacte ; la logique (données, API, progression, paiement) est reprise à l'identique, seule la présentation change.
import Page from "@/components/h-learning/PlayerView.jsx";

export const metadata = { title: "Course Player — H-Company" };
export default function P() { return <Page />; }
