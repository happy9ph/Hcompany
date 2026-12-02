import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Host Public — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/logement/hote-profil/:id" params={await params} />;
}
