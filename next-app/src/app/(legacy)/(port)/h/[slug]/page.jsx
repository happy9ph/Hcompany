import Page from "@/port/pages/HServicePage.jsx";
import HServiceRedesign from "@/components/h-services/LazyHServiceRedesign.jsx";
import { isRedesignedHSlug } from "@/components/h-services/redesigned.js";

export const metadata = { title: "HService Page — H-Company" };
// Refonte de décembre 2026 : transport-bus (et l'alias bus), logement, learning et translate ont leur propre page
// (src/components/h-services). Tous les autres slugs gardent exactement la page du port.
export default async function P({ params }) {
  const { slug } = await params;
  return isRedesignedHSlug(slug) ? <HServiceRedesign slug={slug} /> : <Page />;
}
