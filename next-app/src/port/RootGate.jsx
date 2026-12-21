"use client";
// Lot 2 : « / » comme dans Vite (App.jsx, RootGate) : chacun arrive dans son espace (homeFor), sans connexion on va sur /app.
// L'ancien site (présentation, devenir partenaire) vit sur /infos. Remplace la page technique temporaire de M1.
import { Navigate } from "@/port/router.jsx";
import { useUser } from "@/port/context/Usercontext.jsx";
import { homeFor } from "@/port/lib/home.js";

export default function RootGate() {
  const { user, isAuthenticated, isLoading } = useUser();
  if (isLoading) return <div className="min-h-[60vh] bg-cream" data-root-gate="loading" />;
  return <Navigate to={isAuthenticated ? homeFor(user) : "/app"} replace />;
}
