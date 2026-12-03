import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Transport Home — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/transport" params={await params} />;
}
