import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Trip Detail — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement/mes-sejours/:code" params={await params} />;
}
