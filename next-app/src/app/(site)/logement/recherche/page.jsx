import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Lodge Search — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/logement/recherche" params={await params} />;
}
