import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Transport Search — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport/recherche" params={await params} />;
}
