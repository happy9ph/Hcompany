import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Money Request Pay — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/money/demande/:code" params={await params} />;
}
