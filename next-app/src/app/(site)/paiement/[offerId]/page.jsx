import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Payment — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/paiement/:offerId" params={await params} />;
}
