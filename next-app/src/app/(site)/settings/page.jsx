import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Settings — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/settings" params={await params} />;
}
