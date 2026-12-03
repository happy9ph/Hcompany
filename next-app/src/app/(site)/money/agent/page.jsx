import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Money Agent — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/money/agent" params={await params} />;
}
