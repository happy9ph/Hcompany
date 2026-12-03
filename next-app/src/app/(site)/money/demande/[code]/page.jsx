import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Money Request Pay — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/money/demande/:code" params={await params} />;
}
