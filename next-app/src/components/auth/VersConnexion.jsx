"use client";
// /creer-un-compte n'existe plus comme page (décembre 2026) : /connexion crée le compte à la première connexion.
// Les anciens liens (pied de page, portes d'accès des services) arrivent ici : on part sur /connexion en gardant
// l'état de navigation (redirectTo), sans entrée d'historique en plus.
import { useEffect } from "react";
import { useLocation, useNavigate } from "@/port/router.jsx";

export default function VersConnexion() {
  const navigate = useNavigate();
  const location = useLocation();
  useEffect(() => { navigate("/connexion", { replace: true, state: location.state || undefined }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="min-h-screen bg-cream" aria-busy="true" />;
}
