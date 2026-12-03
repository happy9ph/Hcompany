import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "App Home — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/app" params={await params} />;
}
