import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Partner Dashboard — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/dashboard" params={await params} />;
}
