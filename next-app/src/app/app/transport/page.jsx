import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Transport Map — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/app/transport" params={await params} />;
}
