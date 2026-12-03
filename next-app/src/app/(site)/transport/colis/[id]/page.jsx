import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Cargo Book — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport/colis/:id" params={await params} />;
}
