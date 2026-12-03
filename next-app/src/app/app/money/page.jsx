import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Money Home — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/app/money" params={await params} />;
}
