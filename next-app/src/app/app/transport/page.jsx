import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Transport Map — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/app/transport" params={await params} />;
}
