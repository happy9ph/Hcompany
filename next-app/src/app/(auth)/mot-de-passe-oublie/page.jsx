import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Forgot Password — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/mot-de-passe-oublie" params={await params} />;
}
