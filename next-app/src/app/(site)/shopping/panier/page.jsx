import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Cart Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/panier" params={await params} />;
}
