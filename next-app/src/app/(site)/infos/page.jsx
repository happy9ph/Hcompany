import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Home — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/infos" params={await params} />;
}
