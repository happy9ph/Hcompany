import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Transport Home — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport" params={await params} />;
}
