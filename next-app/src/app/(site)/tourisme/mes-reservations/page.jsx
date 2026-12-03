import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "My Tour Bookings — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/tourisme/mes-reservations" params={await params} />;
}
