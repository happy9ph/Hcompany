import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Resto Pro — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/restaurant/pro" params={await params} />;
}
