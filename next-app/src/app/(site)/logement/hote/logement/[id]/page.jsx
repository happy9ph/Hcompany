import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Property Editor — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement/hote/logement/:id" params={await params} />;
}
