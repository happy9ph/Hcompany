import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Order Detail — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/mes-commandes/:code" params={await params} />;
}
