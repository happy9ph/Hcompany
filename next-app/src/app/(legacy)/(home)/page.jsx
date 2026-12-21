// Bascule (21 déc. 2026, décision du propriétaire) : « / » est directement la page d'accueil du site (contenu de /infos).
// L'ancienne accueil client /app est retirée du site (remplacée par l'application Rafiki) : /app redirige vers « / ».
import InfosPage from "@/components/infos/InfosPage.jsx";
export const metadata = { title: "H-Company — L'informatique qui relie le business" };
export default function Page() { return <InfosPage />; }
