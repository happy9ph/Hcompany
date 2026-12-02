import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "My Tour Bookings — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/tourisme/mes-reservations" params={await params} />;
}
