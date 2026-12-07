"use client";
// Chargement à la demande (React.lazy) : le code des pages refondues forme un fragment JavaScript séparé, téléchargé
// seulement quand une page refondue est affichée. Les cinq autres services /h/* ne le reçoivent jamais.
import { lazy, Suspense } from "react";

const HServiceRedesign = lazy(() => import("./HServiceRedesign.jsx"));

export default function LazyHServiceRedesign({ slug }) {
  return <Suspense fallback={null}><HServiceRedesign slug={slug} /></Suspense>;
}
