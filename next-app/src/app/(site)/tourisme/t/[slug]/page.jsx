import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Tour Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/tourisme/t/:slug" params={await params} />;
}
