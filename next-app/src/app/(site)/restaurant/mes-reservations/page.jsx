import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "My Reservations — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/mes-reservations" params={await params} />;
}
