import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Logement Map — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/app/logement" params={await params} />;
}
