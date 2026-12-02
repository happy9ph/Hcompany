import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "My Cargo — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport/mes-colis" params={await params} />;
}
