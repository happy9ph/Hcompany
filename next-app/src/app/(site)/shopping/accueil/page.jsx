import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Shop Home — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/accueil" params={await params} />;
}
