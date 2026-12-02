import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Interpretation Detail — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/interpretation" params={await params} />;
}
