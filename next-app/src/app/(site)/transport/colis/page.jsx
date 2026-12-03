import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Cargo Home — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport/colis" params={await params} />;
}
