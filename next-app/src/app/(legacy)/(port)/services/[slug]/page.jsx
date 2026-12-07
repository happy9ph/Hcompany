import ServicePage from "@/components/services-expertise/ServicePage.jsx";

export const metadata = { title: "Service Detail — H-Company" };
// Refonte de décembre 2026 : les cinq fiches /services/:slug utilisent src/components/services-expertise
// (le port src/port/pages/ServiceDetail.jsx reste intact).
export default async function P({ params }) {
  const { slug } = await params;
  return <ServicePage slug={slug} />;
}
