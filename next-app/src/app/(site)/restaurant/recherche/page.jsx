import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Resto Search — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/recherche" params={await params} />;
}
