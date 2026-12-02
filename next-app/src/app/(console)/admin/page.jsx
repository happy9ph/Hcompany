import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Admin Dashboard — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/admin" params={await params} />;
}
