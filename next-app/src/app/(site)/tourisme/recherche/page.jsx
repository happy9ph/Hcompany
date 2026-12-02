import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Tour Search — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/tourisme/recherche" params={await params} />;
}
