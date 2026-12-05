// /formations/:id — P2 : ISR à la demande, 0 page pré-générée (v5 §5.4). Identifiant validé par le registre (N-3).
// Les identifiants hors format n'atteignent JAMAIS cette page : le proxy (src/proxy.js, motif INVALID_FORMATION_ID_MATCHER du registre) les envoie en 404
// avant tout rendu, car un notFound() lancé ici est stocké en cache avec le statut 200 (constaté en M1, voir le rapport). Le contrôle ci-dessous
// n'est qu'une seconde protection. Cache borné : revalidate provisoire (3600 s).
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
