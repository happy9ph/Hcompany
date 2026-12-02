import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "My Orders — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/mes-commandes" params={await params} />;
}
