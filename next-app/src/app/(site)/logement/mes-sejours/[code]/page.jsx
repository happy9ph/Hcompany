import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Trip Detail — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/logement/mes-sejours/:code" params={await params} />;
}
