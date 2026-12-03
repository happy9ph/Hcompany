import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Resto My Orders — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/commandes" params={await params} />;
}
