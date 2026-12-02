import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Lodge Book — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/logement/reserver/:slug" params={await params} />;
}
