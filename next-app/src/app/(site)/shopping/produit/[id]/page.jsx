import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Product Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/produit/:id" params={await params} />;
}
