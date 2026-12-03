import PageRenderer from "@/components/PageRenderer.jsx";

export const metadata = { title: "My Reservations — migration M2" };

export default async function Page({ params }) {
  return <PageRenderer id="/restaurant/mes-reservations" params={await params} />;
}
