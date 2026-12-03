import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Checkout — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/formations/bouquets/:code/paiement" params={await params} />;
}
