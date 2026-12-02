import RoutePlaceholder from "@/components/RoutePlaceholder.jsx";

export const metadata = { title: "Qr Login — migration M2" };

export default async function Page({ params }) {
  return <RoutePlaceholder id="/connexion-qr" params={await params} />;
}
