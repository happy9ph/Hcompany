import { notFound } from "next/navigation";
import { SITE_PUBLIC } from "@/lib/site-metadata.js"; // en production publique : route technique retirée (404)
export const metadata = { title: "Erreur volontaire (temporaire)" };
export const dynamic = "force-dynamic";

// TEMPORAIRE (M2) : lève une erreur au rendu pour vérifier error.jsx. À SUPPRIMER avant la production.
export default function Crash() {
  if (SITE_PUBLIC) notFound();
  throw new Error("M2 : erreur volontaire pour tester la page d'erreur");
}
