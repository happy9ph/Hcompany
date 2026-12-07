import Page from "@/port/pages/PartnerDetail.jsx";
import PartnerPage from "@/components/partenaires/LazyPartnerPage.jsx";

export const metadata = { title: "Partner Detail — H-Company" };
// Refonte de décembre 2026 : Lukondo et Confismila ont leur propre page (src/components/partenaires). Tout autre slug garde la page du port.
const REDESIGNED = ["lukondo", "confismila"];
export default async function P({ params }) {
  const { slug } = await params;
  return REDESIGNED.includes(slug) ? <PartnerPage slug={slug} /> : <Page />;
}
