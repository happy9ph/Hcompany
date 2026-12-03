import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Tour Pro — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/tourisme/pro" params={await params} />;
}
