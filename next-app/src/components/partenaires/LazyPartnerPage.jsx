"use client";
// Chargement à la demande (React.lazy) : seul l'affichage de Lukondo ou Confismila télécharge le code de la refonte.
import { lazy, Suspense } from "react";

const PartnerPage = lazy(() => import("./PartnerPage.jsx"));

export default function LazyPartnerPage({ slug }) {
  return <Suspense fallback={null}><PartnerPage slug={slug} /></Suspense>;
}
