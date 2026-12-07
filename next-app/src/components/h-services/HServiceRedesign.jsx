"use client";
// Aiguillage des quatre pages H refondues (décembre 2026). Appelé uniquement pour les slugs de REDESIGNED_H_SLUGS
// (voir redesigned.js) ; les autres services restent servis par src/port/pages/HServicePage.jsx, sans changement.
import { Navigate } from "@/port/router.jsx";
import { useHService } from "./common.jsx";
import TransportPage from "./TransportPage.jsx";
import LogementPage from "./LogementPage.jsx";
import LearningPage from "./LearningPage.jsx";
import TranslatePage from "./TranslatePage.jsx";

const PAGES = { h_transport_bus: TransportPage, h_logement: LogementPage, h_learning: LearningPage, h_translate: TranslatePage };

export default function HServiceRedesign({ slug }) {
  const h = useHService(slug);
  if (!h) return <Navigate to="/infos#explorer" replace />;
  const Page = PAGES[h.key];
  return <Page h={h} />;
}
