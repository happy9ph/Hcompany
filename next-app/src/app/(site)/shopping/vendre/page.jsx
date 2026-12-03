import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Seller Start — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/vendre" params={await params} />;
}
