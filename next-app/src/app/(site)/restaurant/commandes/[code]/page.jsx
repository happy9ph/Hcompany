import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Resto Order Detail — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/commandes/:code" params={await params} />;
}
