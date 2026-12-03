import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Tourism Home — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/tourisme" params={await params} />;
}
