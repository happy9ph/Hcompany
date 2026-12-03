import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Transport Book — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport/reserver/:id" params={await params} />;
}
