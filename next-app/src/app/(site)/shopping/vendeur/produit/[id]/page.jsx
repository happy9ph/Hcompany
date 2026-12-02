import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Product Editor — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/vendeur/produit/:id" params={await params} />;
}
