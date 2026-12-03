import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Seller Reviews — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/pro/avis" params={await params} />;
}
