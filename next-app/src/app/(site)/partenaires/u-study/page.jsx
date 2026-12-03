import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Ustudy Page — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/partenaires/u-study" params={await params} />;
}
