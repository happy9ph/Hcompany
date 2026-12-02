import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Shop Checkout — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/commande" params={await params} />;
}
