import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Track Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/suivi" params={await params} />;
}
