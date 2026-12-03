import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "Payment — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/paiement/:offerId" params={await params} />;
}
