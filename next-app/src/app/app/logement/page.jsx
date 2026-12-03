import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Logement Map — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/app/logement" params={await params} />;
}
