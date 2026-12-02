import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Resto Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/r/:slug" params={await params} />;
}
