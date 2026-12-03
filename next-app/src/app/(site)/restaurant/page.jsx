import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Resto Home — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant" params={await params} />;
}
