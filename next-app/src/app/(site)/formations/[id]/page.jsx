import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Learning Course — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/formations/:id" params={await params} />;
}
