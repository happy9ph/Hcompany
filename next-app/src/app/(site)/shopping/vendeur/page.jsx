import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Seller Dashboard — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/vendeur" params={await params} />;
}
