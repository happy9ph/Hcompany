import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Service Detail — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/services/:slug" params={await params} />;
}
