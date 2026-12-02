import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Agent Dashboard — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/agent" params={await params} />;
}
