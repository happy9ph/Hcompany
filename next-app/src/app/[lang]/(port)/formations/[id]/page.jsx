// /formations/:id — P2 : ISR à la demande, 0 page pré-générée (v5 §5.4). Identifiant validé par le registre (N-3) :
// hors format → 404 sans rendu du composant. Cache borné : revalidate provisoire (3600 s).
import { notFound } from "next/navigation";
import LegacyPage from "@/app/(legacy)/(port)/formations/[id]/page.jsx";
import { isValidFormationId } from "@/lib/migrated-routes.js";
export { metadata } from "@/app/(legacy)/(port)/formations/[id]/page.jsx";
export const dynamicParams = true;
export const revalidate = 3600; // = FORMATION_REVALIDATE (littéral exigé par Next ; test de contrat)
export function generateStaticParams() { return []; }
export default async function FormationLangPage({ params }) {
  const { id } = await params;
  if (!isValidFormationId(id)) notFound();
  return <LegacyPage />;
}
