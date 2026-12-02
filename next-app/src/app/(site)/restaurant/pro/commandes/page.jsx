import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Seller Orders — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/pro/commandes" params={await params} />;
}
