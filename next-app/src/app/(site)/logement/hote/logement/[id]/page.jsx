import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Property Editor — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/logement/hote/logement/:id" params={await params} />;
}
