import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Shop Store — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/shopping/boutique/:slug" params={await params} />;
}
