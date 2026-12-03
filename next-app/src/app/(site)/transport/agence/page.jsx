import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Operator App — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/transport/agence" params={await params} />;
}
