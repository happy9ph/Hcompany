import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Lodge Home — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/logement" params={await params} />;
}
