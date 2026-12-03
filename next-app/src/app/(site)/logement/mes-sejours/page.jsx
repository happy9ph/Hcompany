import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "My Trips — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement/mes-sejours" params={await params} />;
}
