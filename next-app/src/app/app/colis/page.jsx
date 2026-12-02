import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Colis Map — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/app/colis" params={await params} />;
}
