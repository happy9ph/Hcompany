import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Trip Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport/trajet/:id" params={await params} />;
}
