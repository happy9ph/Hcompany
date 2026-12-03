import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Plans Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/formations/bouquets" params={await params} />;
}
