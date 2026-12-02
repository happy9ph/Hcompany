import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Ticket Detail — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport/mes-billets/:code" params={await params} />;
}
