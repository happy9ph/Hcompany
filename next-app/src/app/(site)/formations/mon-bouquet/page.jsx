import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "My Subscription — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/formations/mon-bouquet" params={await params} />;
}
