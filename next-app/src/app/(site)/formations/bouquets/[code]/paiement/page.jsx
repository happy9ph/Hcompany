import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Checkout — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/formations/bouquets/:code/paiement" params={await params} />;
}
