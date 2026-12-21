// TEMPORAIRE (M1/M2) : vérification technique, à SUPPRIMER avant toute mise en production.
import { notFound } from "next/navigation";
import { SITE_PUBLIC } from "@/lib/site-metadata.js"; // en production publique : route technique retirée (404)
import CompatCheck from "@/components/CompatCheck.jsx";
export const metadata = { title: "Contrôles M1", robots: { index: false, follow: false } };
export default function Page() {
  if (SITE_PUBLIC) notFound();
  return (<main className="mx-auto max-w-content px-4 py-10"><h1 className="font-display text-3xl mb-6">Contrôles techniques M1</h1><CompatCheck /></main>);
}
