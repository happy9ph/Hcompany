import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "My Tickets — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport/mes-billets" params={await params} />;
}
