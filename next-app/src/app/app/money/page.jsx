import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Money Home — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/app/money" params={await params} />;
}
