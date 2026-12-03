import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Invoice Pay — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/money/facture/:code" params={await params} />;
}
