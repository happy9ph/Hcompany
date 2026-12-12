// Accueil /app : design aligné sur l'accueil de l'app Rafiki (décembre 2026), propre à Next (Vite reste figé).
// L'ancien accueil porté (src/port/pages/app/AppHome.jsx) est conservé tel quel, non importé ici.
import AccueilRafiki from "@/components/accueil/AccueilRafiki.jsx";

export const metadata = { title: "App Home — H-Company" };
export default function P() { return <AccueilRafiki />; }
