import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Agent Dashboard — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/agent" params={await params} />;
}
