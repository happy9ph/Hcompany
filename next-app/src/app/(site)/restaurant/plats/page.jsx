import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Resto Dishes — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/plats" params={await params} />;
}
