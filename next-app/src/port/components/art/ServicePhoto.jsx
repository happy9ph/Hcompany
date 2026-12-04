"use client";
import { useState } from "react";
import { HServiceArt } from "./ServiceArt.jsx";
import { SERVICE_PHOTOS } from "../../data/photos.js";

/** Vraie photo du service (public/images/services/<clé>.jpg) si elle existe ; sinon l'illustration de marque. */
export default function ServicePhoto({ name, className = "" }) {
  const [missing, setMissing] = useState(false);
  // Emplacement photo : tant qu'aucun fichier sous licence vérifiée n'est enregistré dans data/photos.js, on affiche l'illustration de marque (aucune requête 404).
  if (missing || !SERVICE_PHOTOS.has(name)) return <HServiceArt name={name} className={className} />;
  return <img src={`/images/services/${name}.jpg`} alt="" loading="lazy" decoding="async" onError={() => setMissing(true)} className={`${className} object-cover`} />;
}
