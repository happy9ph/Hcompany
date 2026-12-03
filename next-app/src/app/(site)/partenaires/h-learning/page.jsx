import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Learning Hub — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/partenaires/h-learning" params={await params} />;
}
