import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Lodge Favorites — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/logement/favoris" params={await params} />;
}
