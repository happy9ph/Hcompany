import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Resto Cart — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/panier" params={await params} />;
}
