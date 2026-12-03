import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Sign In — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/connexion" params={await params} />;
}
