import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Trip Page — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport/trajet/:id" params={await params} />;
}
