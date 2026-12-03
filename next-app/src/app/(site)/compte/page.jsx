import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Account — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/compte" params={await params} />;
}
