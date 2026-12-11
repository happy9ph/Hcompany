import ClientOnly from "@/port/ClientOnly.jsx";
import Page from "@/port/pages/AdminDashboard.jsx";
import AdminConfirmGate from "@/port/components/admin/AdminConfirmGate.jsx";
import SlateScope from "@/components/console/SlateScope.jsx";

export const metadata = { title: "Admin Dashboard — H-Company" };
// Palette « bleu ardoise » appliquée par l'enveloppe ; verrou et page portés inchangés.
export default function P() { return <ClientOnly><SlateScope><AdminConfirmGate><Page /></AdminConfirmGate></SlateScope></ClientOnly>; }
