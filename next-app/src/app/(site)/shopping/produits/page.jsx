import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Shop Catalog — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/produits" params={await params} />;
}
