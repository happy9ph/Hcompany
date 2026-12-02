import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Money Agent — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/money/agent" params={await params} />;
}
