"use client";
import { useEffect, useState } from "react";
// Rend les enfants uniquement après montage (pages portées dépendant de l'heure/locale : évite l'écart d'hydratation).
export default function ClientOnly({ children, fallback = null }) {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m ? children : fallback;
}
