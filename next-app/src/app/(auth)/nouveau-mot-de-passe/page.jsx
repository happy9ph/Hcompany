import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "New Password — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/nouveau-mot-de-passe" params={await params} />;
}
