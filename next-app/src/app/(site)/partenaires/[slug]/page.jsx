import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Partner Detail — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/partenaires/:slug" params={await params} />;
}
