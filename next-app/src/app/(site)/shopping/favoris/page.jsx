import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Favorites Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/favoris" params={await params} />;
}
