import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Property Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/logement/s/:slug" params={await params} />;
}
