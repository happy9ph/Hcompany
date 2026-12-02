import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Tourism Home — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/tourisme" params={await params} />;
}
