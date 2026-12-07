// /infos (et /fr/infos, /en/infos qui réexportent cette page) : présentation de H-Company.
// Refonte décembre 2026 : composants propres à la page dans src/components/infos (le port Vite src/port/pages/Home.jsx reste intact).
import InfosPage from "@/components/infos/InfosPage.jsx";
export const metadata = { title: "H-Company", description: "H-Company, le réseau tech de l'Afrique centrale : services, partenaires et vision." };
export default function Page() { return <InfosPage />; }
