import { notFound } from "next/navigation";
import { SITE_PUBLIC } from "@/lib/site-metadata.js"; // en production publique : route technique retirée (404)
import AdminConsole from "@/components/console/AdminConsole.jsx";

// TEMPORAIRE — aperçu de conception de la console d'administration (données fictives, aucune action, aucune session lue).
export const metadata = { title: "Console admin — aperçu de conception", robots: { index: false, follow: false } };
export default function P() { if (SITE_PUBLIC) notFound(); return <AdminConsole />; }
